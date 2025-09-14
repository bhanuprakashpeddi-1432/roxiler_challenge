'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('ratings', [
      // Tech Electronics Hub ratings (Store ID: 1)
      {
        user_id: 3, // John Customer
        store_id: 1,
        rating: 5,
        created_at: new Date('2024-01-15'),
        updated_at: new Date('2024-01-15')
      },
      {
        user_id: 4, // Jane Shopper
        store_id: 1,
        rating: 4,
        created_at: new Date('2024-01-20'),
        updated_at: new Date('2024-01-20')
      },
      {
        user_id: 6, // Mike Reviewer
        store_id: 1,
        rating: 5,
        created_at: new Date('2024-02-01'),
        updated_at: new Date('2024-02-01')
      },

      // Fashion Forward Boutique ratings (Store ID: 2)
      {
        user_id: 3, // John Customer
        store_id: 2,
        rating: 3,
        created_at: new Date('2024-01-18'),
        updated_at: new Date('2024-01-18')
      },
      {
        user_id: 4, // Jane Shopper
        store_id: 2,
        rating: 5,
        created_at: new Date('2024-01-25'),
        updated_at: new Date('2024-01-25')
      },

      // Organic Food Market ratings (Store ID: 3)
      {
        user_id: 3, // John Customer
        store_id: 3,
        rating: 4,
        created_at: new Date('2024-01-22'),
        updated_at: new Date('2024-01-22')
      },
      {
        user_id: 4, // Jane Shopper
        store_id: 3,
        rating: 4,
        created_at: new Date('2024-02-05'),
        updated_at: new Date('2024-02-05')
      },
      {
        user_id: 6, // Mike Reviewer
        store_id: 3,
        rating: 5,
        created_at: new Date('2024-02-10'),
        updated_at: new Date('2024-02-10')
      },

      // Book Corner Cafe ratings (Store ID: 4)
      {
        user_id: 3, // John Customer
        store_id: 4,
        rating: 5,
        created_at: new Date('2024-01-30'),
        updated_at: new Date('2024-01-30')
      },
      {
        user_id: 6, // Mike Reviewer
        store_id: 4,
        rating: 4,
        created_at: new Date('2024-02-12'),
        updated_at: new Date('2024-02-12')
      },

      // Fitness First Gym ratings (Store ID: 5)
      {
        user_id: 4, // Jane Shopper
        store_id: 5,
        rating: 3,
        created_at: new Date('2024-02-08'),
        updated_at: new Date('2024-02-08')
      },
      {
        user_id: 6, // Mike Reviewer
        store_id: 5,
        rating: 4,
        created_at: new Date('2024-02-15'),
        updated_at: new Date('2024-02-15')
      },

      // Coffee Culture ratings (Store ID: 6)
      {
        user_id: 3, // John Customer
        store_id: 6,
        rating: 5,
        created_at: new Date('2024-02-20'),
        updated_at: new Date('2024-02-20')
      },
      {
        user_id: 4, // Jane Shopper
        store_id: 6,
        rating: 4,
        created_at: new Date('2024-02-25'),
        updated_at: new Date('2024-02-25')
      },
      {
        user_id: 6, // Mike Reviewer
        store_id: 6,
        rating: 5,
        created_at: new Date('2024-03-01'),
        updated_at: new Date('2024-03-01')
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('ratings', null, {});
  }
};