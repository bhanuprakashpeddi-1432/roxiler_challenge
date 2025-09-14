'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('stores', [
      {
        id: 1,
        name: 'Tech Electronics Hub',
        email: 'contact@techelectronics.com',
        address: '100 Technology Drive, Innovation Park, Silicon Valley, CA 94000',
        owner_id: 2, // Store Owner One
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        name: 'Fashion Forward Boutique',
        email: 'hello@fashionforward.com',
        address: '250 Fashion Street, Style District, New York, NY 10001',
        owner_id: 2, // Store Owner One
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        name: 'Organic Food Market',
        email: 'info@organicfoodmarket.com',
        address: '500 Green Way, Healthy Heights, Portland, OR 97201',
        owner_id: 5, // Store Owner Two
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        name: 'Book Corner Cafe',
        email: 'books@bookcorner.com',
        address: '75 Literature Lane, Reader\'s Row, Boston, MA 02101',
        owner_id: null, // No owner assigned
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 5,
        name: 'Fitness First Gym',
        email: 'membership@fitnessfirst.com',
        address: '800 Muscle Street, Strength City, Miami, FL 33101',
        owner_id: 5, // Store Owner Two
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 6,
        name: 'Coffee Culture',
        email: 'brew@coffeeculture.com',
        address: '123 Bean Avenue, Roast District, Seattle, WA 98101',
        owner_id: null, // No owner assigned
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // Reset sequence for stores table
    await queryInterface.sequelize.query('SELECT setval(\'stores_id_seq\', (SELECT MAX(id) FROM stores));');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('stores', null, {});
  }
};