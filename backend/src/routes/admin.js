const express = require('express');
const { Op } = require('sequelize');
const { User, Store, Rating } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { storeValidation, registerValidation } = require('../middleware/validation');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken, requireAdmin);

// GET /api/admin/dashboard - Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count()
    ]);

    // Get user distribution by role
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
      ],
      group: ['role']
    });

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentStats = await Promise.all([
      User.count({ where: { created_at: { [Op.gte]: thirtyDaysAgo } } }),
      Store.count({ where: { created_at: { [Op.gte]: thirtyDaysAgo } } }),
      Rating.count({ where: { created_at: { [Op.gte]: thirtyDaysAgo } } })
    ]);

    res.json({
      totals: {
        users: totalUsers,
        stores: totalStores,
        ratings: totalRatings
      },
      usersByRole: usersByRole.reduce((acc, item) => {
        acc[item.role] = parseInt(item.dataValues.count);
        return acc;
      }, {}),
      recentActivity: {
        newUsers: recentStats[0],
        newStores: recentStats[1],
        newRatings: recentStats[2]
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/admin/users - List users with filtering and sorting
router.get('/users', async (req, res) => {
  try {
    const { 
      search, 
      role, 
      page = 1, 
      limit = 10, 
      sort = 'created_at', 
      order = 'DESC' 
    } = req.query;

    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }
    if (role && ['admin', 'user', 'owner'].includes(role)) {
      whereClause.role = role;
    }

    // Valid sort fields
    const validSortFields = ['name', 'email', 'role', 'created_at'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAndCountAll({
      where: whereClause,
      order: [[sortField, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: ['id', 'name', 'email', 'address', 'role', 'created_at']
    });

    res.json({
      users: users.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: users.count,
        totalPages: Math.ceil(users.count / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/admin/stores - List stores with filtering and sorting
router.get('/stores', async (req, res) => {
  try {
    const { 
      search, 
      page = 1, 
      limit = 10, 
      sort = 'created_at', 
      order = 'DESC' 
    } = req.query;

    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Valid sort fields
    const validSortFields = ['name', 'email', 'address', 'created_at'];
    const sortField = validSortFields.includes(sort) ? sort : 'created_at';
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

    // Add rating statistics
    const storesWithStats = stores.rows.map(store => {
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

// POST /api/admin/users - Create new user (admin or owner)
router.post('/users', [
  ...registerValidation,
  body('role').isIn(['admin', 'user', 'owner']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, address, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      address,
      password_hash: password,
      role
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/admin/stores - Create new store
router.post('/stores', storeValidation, async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // If owner_id is provided, verify the user exists and has 'owner' role
    if (owner_id) {
      const owner = await User.findByPk(owner_id);
      if (!owner) {
        return res.status(400).json({ message: 'Owner not found' });
      }
      if (owner.role !== 'owner') {
        return res.status(400).json({ message: 'User must have owner role' });
      }
    }

    // Create new store
    const store = await Store.create({
      name,
      email,
      address,
      owner_id: owner_id || null
    });

    // Fetch store with owner details
    const storeWithOwner = await Store.findByPk(store.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(201).json({
      message: 'Store created successfully',
      store: storeWithOwner
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting self
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/admin/stores/:id - Delete store
router.delete('/stores/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    await store.destroy();
    res.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;