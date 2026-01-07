const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Flight = sequelize.define('Flight', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    flight_number: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    departure_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    arrival_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    available_seats: {
      type: DataTypes.INTEGER,
      defaultValue: 180,
    },
    status: {
      type: DataTypes.STRING(50),
      defaultValue: 'scheduled',
    },
  }, {
    tableName: 'flights',
    timestamps: true,
    underscored: true,
  });

  Flight.associate = (models) => {
    Flight.belongsTo(models.Airline, { foreignKey: 'airline_id' });
    Flight.belongsTo(models.Airport, { as: 'DepartureAirport', foreignKey: 'departure_airport_id' });
    Flight.belongsTo(models.Airport, { as: 'ArrivalAirport', foreignKey: 'arrival_airport_id' });
    Flight.hasMany(models.Booking, { foreignKey: 'flight_id' });
  };

  return Flight;
};