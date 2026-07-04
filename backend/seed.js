/**
 * Seed script - populates the database with sample users, tasks, and comments.
 * Run with: npm run seed   (from the backend/ directory)
 *
 * WARNING: This will wipe existing Users, Tasks, and Comments collections.
 */
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

const User = require('./models/User');
const Task = require('./models/Task');
const Comment = require('./models/Comment');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Comment.deleteMany();
    await Task.deleteMany();
    await User.deleteMany();

    console.log('Creating sample users...');
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { name: 'Alice Johnson', email: 'alice@example.com', password: defaultPassword },
      { name: 'Bob Smith', email: 'bob@example.com', password: defaultPassword },
      { name: 'Carol Davis', email: 'carol@example.com', password: defaultPassword },
    ]);

    const [alice, bob, carol] = users;

    console.log('Creating sample tasks...');
    const tasks = await Task.insertMany([
      {
        title: 'Design landing page wireframes',
        description: 'Create low-fidelity wireframes for the new marketing landing page.',
        assignedTo: bob._id,
        createdBy: alice._id,
        priority: 'High',
        status: 'In Progress',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment.',
        assignedTo: carol._id,
        createdBy: alice._id,
        priority: 'High',
        status: 'To Do',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Write API documentation',
        description: 'Document all REST endpoints using a clear, consistent format.',
        assignedTo: alice._id,
        createdBy: bob._id,
        priority: 'Medium',
        status: 'To Do',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Fix login page responsiveness',
        description: 'The login form breaks on screens narrower than 400px.',
        assignedTo: bob._id,
        createdBy: carol._id,
        priority: 'Medium',
        status: 'Completed',
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Research third-party email service',
        description: 'Compare SendGrid, Mailgun, and AWS SES for transactional email needs.',
        assignedTo: carol._id,
        createdBy: bob._id,
        priority: 'Low',
        status: 'To Do',
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Code review: authentication module',
        description: 'Review the JWT auth implementation for security issues.',
        assignedTo: alice._id,
        createdBy: carol._id,
        priority: 'High',
        status: 'In Progress',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
    ]);

    console.log('Creating sample comments...');
    await Comment.insertMany([
      {
        taskId: tasks[0]._id,
        userId: alice._id,
        comment: 'Please make sure the wireframes include a mobile view as well.',
      },
      {
        taskId: tasks[0]._id,
        userId: bob._id,
        comment: 'Got it, I will have a first draft ready by tomorrow.',
      },
      {
        taskId: tasks[3]._id,
        userId: carol._id,
        comment: 'Verified the fix on iPhone SE and Galaxy S8 viewports. Looks good!',
      },
      {
        taskId: tasks[5]._id,
        userId: alice._id,
        comment: 'Looking into refresh token handling, will update by EOD.',
      },
    ]);

    console.log('\n✅ Seed data created successfully!');
    console.log('\nSample login credentials (all use password: password123):');
    console.log('  alice@example.com');
    console.log('  bob@example.com');
    console.log('  carol@example.com');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
