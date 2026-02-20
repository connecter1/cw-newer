import Product from './Product.js';
import Restaurant from './Restaurant.js';

export default function setupAssociations() {
  Product.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });
  Restaurant.hasMany(Product, { foreignKey: 'restaurantId', as: 'products' });
}