const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all courses
router.get('/courses', async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        createdBy: { select: { id: true, email: true } },
        modules: true,
        _count: { select: { enrollments: true } }
      }
    });
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Error fetching courses' });
  }
});

// Create a new course (protected - only authenticated users)
router.post('/courses', authenticateToken, async (req, res) => {
  const { title, description } = req.body;
  try {
    const course = await prisma.course.create({
      data: {
        title,
        description,
        createdById: req.user.userId
      },
      include: {
        createdBy: { select: { id: true, email: true } }
      }
    });
    res.status(201).json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ message: 'Error creating course' });
  }
});

// Get single course with modules
router.get('/courses/:id', async (req, res) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        createdBy: { select: { id: true, email: true } },
        modules: { orderBy: { order: 'asc' } },
        enrollments: { include: { user: { select: { id: true, email: true } } } }
      }
    });
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ message: 'Error fetching course' });
  }
});

// Enroll user in a course
router.post('/courses/:id/enroll', authenticateToken, async (req, res) => {
  try {
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: req.user.userId,
        courseId: parseInt(req.params.id)
      }
    });
    res.status(201).json({ message: 'Enrolled successfully', enrollment });
  } catch (error) {
    console.error('Error enrolling:', error);
    res.status(500).json({ message: 'Error enrolling in course' });
  }
});

module.exports = router;
