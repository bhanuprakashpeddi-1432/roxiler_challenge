const express = require('express');
const { Op } = require('sequelize');
const { Store, User, Rating } = require('../models');
const { authenticateToken, requireAuth } = require('../middleware/auth');
const { rateStoreValidation } = require('../middleware/validation');

const router = express.Router();

// GET /api/stores - List all stores with search and pagination
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 10, sort = 'name', order = 'ASC' } = req.query;
    const offset = (page - 1) * limit;

    // Build where clause for search
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Valid sort fields
    const validSortFields = ['name', 'address', 'created_at'];
    const sortField = validSortFields.includes(sort) ? sort : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAndCountAll({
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
      order: [[sortField, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    // Calculate average ratings and current user's rating
    const storesWithRatings = stores.rows.map(store => {
      const ratings = store.ratings || [];
      const totalRatings = ratings.length;
      const averageRating = totalRatings > 0 
        ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings) * 10) / 10
        : 0;

      // Find current user's rating if authenticated
      let userRating = null;
      if (req.user) {
        const userRatingObj = ratings.find(r => r.user_id === req.user.id);
        userRating = userRatingObj ? userRatingObj.rating : null;
      }

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        email: store.email,
        owner: store.owner,
        averageRating,
        totalRatings,
        userRating,
        created_at: store.created_at
      };
    });

    res.json({
      stores: storesWithRatings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: stores.count,
        totalPages: Math.ceil(stores.count / limit)
      }
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/stores/:id - Get store details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const store = await Store.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Rating,
          as: 'ratings',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Calculate average rating
    const ratings = store.ratings || [];
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 
      ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings) * 10) / 10
      : 0;

    // Find current user's rating if authenticated
    let userRating = null;
    if (req.user) {
      const userRatingObj = ratings.find(r => r.user_id === req.user.id);
      userRating = userRatingObj ? userRatingObj.rating : null;
    }

    res.json({
      id: store.id,
      name: store.name,
      address: store.address,
      email: store.email,
      owner: store.owner,
      averageRating,
      totalRatings,
      userRating,
      created_at: store.created_at
    });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/stores/:id/rate - Submit or update rating for a store
router.post('/:id/rate', authenticateToken, requireAuth, rateStoreValidation, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const existingRating = await Rating.findOne({
      where: { user_id: userId, store_id: id }
    });

    if (existingRating) {
      // Update existing rating
      await existingRating.update({ rating });
      res.json({ 
        message: 'Rating updated successfully',
        rating: {
          id: existingRating.id,
          rating: existingRating.rating,
          store_id: existingRating.store_id,
          updated_at: existingRating.updated_at
        }
      });
    } else {
      // Create new rating
      const newRating = await Rating.create({
        user_id: userId,
        store_id: id,
        rating
      });
      
      res.status(201).json({ 
        message: 'Rating submitted successfully',
        rating: {
          id: newRating.id,
          rating: newRating.rating,
          store_id: newRating.store_id,
          created_at: newRating.created_at
        }
      });
    }
  } catch (error) {
    console.error('Rate store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;