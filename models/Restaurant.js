import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class Restaurant extends Model {}

Restaurant.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [3, 255]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    cuisineType: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
      validate: {
        min: -90,
        max: 90
      }
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
      validate: {
        min: -180,
        max: 180
      }
    },
    location: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: true
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: true,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 5
      }
    },
   price_range: {
  type: DataTypes.ENUM('', '$', '$$', '$$$', '$$$$'),
  defaultValue: '',
},
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    isOpen: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    coverImage: {
  type: DataTypes.STRING(500),
  allowNull: true,
}
  },
  {
    sequelize,
    tableName: 'restaurants',
    timestamps: true,
    underscored: true,
    modelName: 'Restaurant',
    hooks: {
      beforeSave: async (restaurant) => {
        if (restaurant.latitude != null && restaurant.longitude != null) {
          restaurant.location = {
            type: 'Point',
            coordinates: [
              Number(restaurant.longitude),
              Number(restaurant.latitude)
            ]
          };
        }
      }
    }
  }
);

export default Restaurant;