const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getTasksByProject, createTask, updateTask, deleteTask, getMyTasks
} = require('../controllers/taskController');

router.use(protect);
router.get('/my', getMyTasks);
router.get('/project/:projectId', getTasksByProject);
router.post('/', createTask);
router.route('/:id').put(updateTask).delete(deleteTask);

module.exports = router;