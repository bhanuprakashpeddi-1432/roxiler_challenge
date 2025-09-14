'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Store extends Model {
    static associate(models) {
      // A store belongs to a user (owner)
      Store.belongsTo(models.User, {
        foreignKey: 'owner_id',
        as: 'owner'
      });
      
      // A store can have many ratings
      Store.hasMany(models.Rating, {
        foreignKey: 'store_id',
        as: 'ratings'
      });
    }

    // Calculate average rating
    async getAverageRating() {
      const ratings = await this.getRatings();
      if (ratings.length === 0) return 0;
      
      const sum = ratings.reduce((acc, rating) => acc + rating.rating, 0);
      return Math.round((sum / ratings.length) * 10) / 10; // Round to 1 decimal
    }
  }

  Store.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true,
        notEmpty: true
      }
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 400]
      }
    },
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    created_at: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'Store',
    tableName: 'stores',
    underscored: true
  });
  
  return Store;
};