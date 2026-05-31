const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './shop_database.sqlite',
    logging: false 
});
const Category = sequelize.define('Category', {
    name: { type: DataTypes.STRING, allowNull: false, unique: true }
});
const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true }
});
const Product = sequelize.define('Product', {
    title: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    stock: { type: DataTypes.INTEGER, defaultValue: 0 }
});
const Order = sequelize.define('Order', {
    orderDate: { type: DataTypes.DATE, defaultValue: Sequelize.NOW },
    status: { type: DataTypes.STRING, defaultValue: 'Pending' }
});
const Review = sequelize.define('Review', {
    rating: { type: DataTypes.INTEGER, allowNull: false },
    comment: { type: DataTypes.TEXT }
});
const OrderItem = sequelize.define('OrderItem', {
    quantity: { type: DataTypes.INTEGER, defaultValue: 1 }
});
Category.hasMany(Product, { foreignKey: 'categoryId', onDelete: 'CASCADE' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });
User.hasMany(Review, { foreignKey: 'userId', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'userId' });
Product.hasMany(Review, { foreignKey: 'productId', onDelete: 'CASCADE' });
Review.belongsTo(Product, { foreignKey: 'productId' });
User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });
Order.belongsToMany(Product, { throw: OrderItem, through: 'OrderItem', foreignKey: 'orderId' });
Product.belongsToMany(Order, { throw: OrderItem, through: 'OrderItem', foreignKey: 'productId' });

const crud = {
    create: async (model, data) => {
        return await model.create(data);
    },
    getAll: async (model, includeModels = []) => {
        return await model.findAll({ include: includeModels });
    },
    update: async (model, id, updatedData) => {
        const item = await model.findByPk(id);
        if (item) {
            return await item.update(updatedData);
        }
        throw new Error(`Елемент з id ${id} не знайдено`);
    },
    delete: async (model, id) => {
        const item = await model.findByPk(id);
        if (item) {
            await item.destroy();
            return { message: `Елемент з id ${id} успішно видалено` };
        }
        throw new Error(`Елемент з id ${id} не знайдено`);
    }
};