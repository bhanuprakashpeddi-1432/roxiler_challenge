'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('Admin123!', 12);
    const hashedUserPassword = await bcrypt.hash('User123!', 12);
    const hashedOwnerPassword = await bcrypt.hash('Owner123!', 12);

    // Insert users
    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        name: 'System Administrator',
        email: 'admin@storerating.com',
        password_hash: hashedPassword,
        address: '123 Admin Street, Tech City, TC 12345',
        role: 'admin',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        name: 'Store Owner One',
        email: 'owner1@stores.com',
        password_hash: hashedOwnerPassword,
        address: '456 Business Ave, Commerce City, CC 67890',
        role: 'owner',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        name: 'John Customer',
        email: 'john@customer.com',
        password_hash: hashedUserPassword,
        address: '789 Customer Lane, User Town, UT 11111',
        role: 'user',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        name: 'Jane Shopper',
        email: 'jane@shopper.com',
        password_hash: hashedUserPassword,
        address: '321 Shopper Street, Buyer City, BC 22222',
        role: 'user',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 5,
        name: 'Store Owner Two',
        email: 'owner2@stores.com',
        password_hash: hashedOwnerPassword,
        address: '555 Retail Road, Shop Town, ST 33333',
        role: 'owner',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 6,
        name: 'Mike Reviewer',
        email: 'mike@reviewer.com',
        password_hash: hashedUserPassword,
        address: '666 Review Boulevard, Rating City, RC 44444',
        role: 'user',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // Reset sequence for users table
    await queryInterface.sequelize.query('SELECT setval(\'users_id_seq\', (SELECT MAX(id) FROM users));');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};