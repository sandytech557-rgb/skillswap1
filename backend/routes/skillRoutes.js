const express = require('express');
const { getAllSkills, createSkill, updateSkill, deleteSkill } = require('../controllers/skillController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/', getAllSkills);
router.post('/', resolveUser, createSkill);
router.put('/:id', resolveUser, updateSkill);
router.delete('/:id', resolveUser, deleteSkill);

module.exports = router;
