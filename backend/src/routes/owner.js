const express = require('express');
const { Store, Rating, User } = require('../models');
const { authenticateToken, requireAdminOrOwner } = require('../middleware/auth');

const router = express.Router();

// All owner routes require authentication
router.use(authenticateToken, requireAdminOrOwner);

// GET /api/owner/stores/:id/ratings - Get ratings for a specific store
router.get('/stores/:id/ratings', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, sort = 'created_at', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    // Check if store exists
    const store = await Store.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user is the owner of this store or an admin
    if (req.user.role !== 'admin' && (!store.owner || store.owner.id !== req.user.id)) {
      return res.status(403).json({ message: 'Access denied. You can only view ratings for your own stores.' });
    }

    // Valid sort fields
    const validSortFields = ['rating', 'created_at', 'updated_at'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    // Get ratings for this store
    const ratings = await Rating.findAndCountAll({
      where: { store_id: id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [[sortField, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Calculate average rating
    const allRatings = await Rating.findAll({
      where: { store_id: id },
      attributes: ['rating']
    });

    const totalRatings = allRatings.length;
    const averageRating = totalRatings > 0 
      ? Math.round((allRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings) * 10) / 10
      : 0;

    res.json({
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
        owner: store.owner
      },
      ratings: ratings.rows.map(rating => ({
        id: rating.id,
        rating: rating.rating,
        user: rating.user,
        created_at: rating.created_at,
        updated_at: rating.updated_at
      })),
      statistics: {
        averageRating,
        totalRatings,
        ratingDistribution: {
          5: allRatings.filter(r => r.rating === 5).length,
          4: allRatings.filter(r => r.rating === 4).length,
          3: allRatings.filter(r => r.rating === 3).length,
          2: allRatings.filter(r => r.rating === 2).length,
          1: allRatings.filter(r => r.rating === 1).length
        }
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: ratings.count,
        totalPages: Math.ceil(ratings.count / limit)
      }
    });
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/owner/stores - Get stores owned by the current user
router.get('/stores', async (req, res) => {
  try {
    const userId = req.user.id;

    // If admin, show all stores; if owner, show only owned stores
    const whereClause = req.user.role === 'admin' ? {} : { owner_id: userId };

    const stores = await Store.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Rating,
          as: 'ratings',
          attributes: ['rating']
        }
      ],
      order: [['name', 'ASC']]
    });

    // Add rating statistics for each store
    const storesWithStats = stores.map(store => {
      const ratings = store.ratings || [];
      const totalRatings = ratings.length;
      const averageRating = totalRatings > 0 
        ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings) * 10) / 10
        : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        averageRating,
        totalRatings,
        created_at: store.created_at
      };
    });

    res.json({
      stores: storesWithStats,
      total: storesWithStats.length
    });
  } catch (error) {
    console.error('Get owned stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/owner/dashboard - Owner dashboard with store performance
router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user.id;

    // If admin, show all stores; if owner, show only owned stores
    const whereClause = req.user.role === 'admin' ? {} : { owner_id: userId };

    const stores = await Store.findAll({
      where: whereClause,
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: ['rating', 'created_at']
        }
      ]
    });

    // Calculate overall statistics
    let totalStores = stores.length;
    let totalRatings = 0;
    let totalRatingSum = 0;
    let recentRatings = 0;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const storeStats = stores.map(store => {
      const ratings = store.ratings || [];
      const storeRatingCount = ratings.length;
      const storeRatingSum = ratings.reduce((sum, r) => sum + r.rating, 0);
      const storeAverage = storeRatingCount > 0 ? storeRatingSum / storeRatingCount : 0;
      
      const recentStoreRatings = ratings.filter(r => new Date(r.created_at) >= thirtyDaysAgo).length;

      totalRatings += storeRatingCount;
      totalRatingSum += storeRatingSum;
      recentRatings += recentStoreRatings;

      return {
        id: store.id,
        name: store.name,
        totalRatings: storeRatingCount,
        averageRating: Math.round(storeAverage * 10) / 10,
        recentRatings: recentStoreRatings
      };
    });

    const overallAverage = totalRatings > 0 ? Math.round((totalRatingSum / totalRatings) * 10) / 10 : 0;

    res.json({
      summary: {
        totalStores,
        totalRatings,
        averageRating: overallAverage,
        recentRatings
      },
      stores: storeStats.sort((a, b) => b.averageRating - a.averageRating) // Sort by rating
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;