const Skill = require('../models/Skill');
const TimeSlot = require('../models/TimeSlot');

async function getAllSkills(req, res, next) {
  try {
    const { search = '', category = 'All', level = 'All', sort = 'rating-desc' } = req.query;
    const query = {};
    if (category !== 'All') query.category = category;
    if (level !== 'All') query.level = level;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { mentorName: regex }];
    }

    const sortObj =
      sort === 'cost-asc'
        ? { creditCost: 1 }
        : sort === 'cost-desc'
        ? { creditCost: -1 }
        : { rating: -1 };

    const skills = await Skill.find(query).sort(sortObj).lean();
    const skillIds = skills.map((s) => s._id);
    const slots = await TimeSlot.find({ skill: { $in: skillIds } }).lean();

    const enriched = skills.map((s) => ({
      ...s,
      slots: slots.filter((sl) => sl.skill.toString() === s._id.toString()),
    }));

    res.json({ skills: enriched });
  } catch (err) {
    next(err);
  }
}

async function createSkill(req, res, next) {
  try {
    const { title, description, category, level, duration, creditCost, slots } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Skill title cannot be empty.' });
    }
    const numCost = Number(creditCost);
    if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
      return res.status(400).json({ message: 'Credit cost must be between 1 and 5.' });
    }
    const numDuration = Number(duration);
    if (numDuration !== 30 && numDuration !== 60) {
      return res.status(400).json({ message: 'Duration must be 30 or 60 minutes.' });
    }
    if (!Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({ message: 'Please add at least one available time slot.' });
    }

    const now = Date.now();
    for (const s of slots) {
      const ms = new Date(s).getTime();
      if (Number.isNaN(ms) || ms <= now) {
        return res.status(400).json({ message: 'All time slots must be valid future dates.' });
      }
    }

    const skill = await Skill.create({
      title: title.trim(),
      description: (description || '').trim(),
      mentor: req.user._id,
      mentorName: req.user.name,
      category,
      level,
      duration: numDuration,
      creditCost: numCost,
    });

    const createdSlots = await TimeSlot.insertMany(
      slots.map((s) => ({
        skill: skill._id,
        mentor: req.user._id,
        startTime: new Date(s),
      }))
    );

    res.status(201).json({ skill: { ...skill.toObject(), slots: createdSlots } });
  } catch (err) {
    next(err);
  }
}

async function updateSkill(req, res, next) {
  try {
    const skill = await Skill.findOne({ _id: req.params.id, mentor: req.user._id });
    if (!skill) return res.status(404).json({ message: 'Skill offer not found or unauthorized.' });
    const { title, description, creditCost } = req.body;
    if (title) skill.title = title.trim();
    if (description !== undefined) skill.description = description;
    if (creditCost !== undefined) skill.creditCost = Number(creditCost);
    await skill.save();
    res.json({ skill });
  } catch (err) {
    next(err);
  }
}

async function deleteSkill(req, res, next) {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, mentor: req.user._id });
    if (!skill) return res.status(404).json({ message: 'Skill offer not found or unauthorized.' });
    await TimeSlot.deleteMany({ skill: skill._id });
    res.json({ message: 'Skill offer deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllSkills, createSkill, updateSkill, deleteSkill };
