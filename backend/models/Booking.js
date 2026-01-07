const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Booking = sequelize.define('Booking', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    booking_number: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    passengers: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    total_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(50),
      defaultValue: 'confirmed',
    },
    payment_status: {
      type: DataTypes.STRING(50),
      defaultValue: 'pending',
    },
  }, {
    tableName: 'bookings',
    timestamps: true,
    underscored: true,
  });

  Booking.associate = (models) => {
    Booking.belongsTo(models.User, { foreignKey: 'user_id' });
    Booking.belongsTo(models.Flight, { foreignKey: 'flight_id' });
    Booking.hasOne(models.Review, { foreignKey: 'booking_id' });
  };

  return Booking;
};