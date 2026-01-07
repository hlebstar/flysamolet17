const { Sequelize } = require('sequelize');
const config = require('../config/config');
const UserModel = require('./User');
const FlightModel = require('./Flight');
const BookingModel = require('./Booking');
const AirlineModel = require('./Airline');
const AirportModel = require('./Airport');
const ReviewModel = require('./Review');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    dialectOptions: dbConfig.dialectOptions,
  }
);

const db = {
  sequelize,
  Sequelize,
  User: UserModel(sequelize),
  Flight: FlightModel(sequelize),
  Booking: BookingModel(sequelize),
  Airline: AirlineModel(sequelize),
  Airport: AirportModel(sequelize),
  Review: ReviewModel(sequelize),
};

// Установка связей
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

module.exports = db;