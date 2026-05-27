const { Router } = require('express');
const {
  createWeatherRecord,
  getAllWeatherRecords,
  getWeatherRecordById,
  updateWeatherRecord,
  deleteWeatherRecord,
} = require('../controllers/weatherController');
const {
  validateBody,
  validateIdParam,
  validateQuery,
} = require('../validators/weatherValidator');

const router = Router();

router
  .route('/')
  .post(validateBody, createWeatherRecord)
  .get(validateQuery, getAllWeatherRecords);

router
  .route('/:id')
  .get(validateIdParam, getWeatherRecordById)
  .put(validateIdParam, validateBody, updateWeatherRecord)
  .delete(validateIdParam, deleteWeatherRecord);

module.exports = router;
