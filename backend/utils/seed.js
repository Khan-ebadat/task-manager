import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

dotenv.config();

const sampleTasks = [
  {
    title: 'Finalize project requirements',
    description: 'Review the assignment brief and confirm all mandatory features are covered before submission.',
    status: 'Completed',
    priority: 'High',
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Design dashboard layout',
    description: 'Create a clean SaaS-style dashboard with statistics cards and recent activity sections.',
    status: 'Completed',
    priority: 'High',
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Implement task CRUD API',
    description: 'Build Express endpoints for creating, reading, updating, and deleting tasks with validation.',
    status: 'In Progress',
    priority: 'High',
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Build task filtering and search',
    description: 'Add status, priority filters and title search to the tasks page and API query handling.',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Write backend API tests',
    description: 'Cover core CRUD operations, validation errors, and not-found cases with Jest and Supertest.',
    status: 'Pending',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Prepare deployment configuration',
    description: 'Add Vercel and Render configuration notes and ensure environment variables are documented.',
    status: 'Pending',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Polish mobile responsiveness',
    description: 'Verify the sidebar, forms, and task cards work well on tablet and mobile screen sizes.',
    status: 'Pending',
    priority: 'Low',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Add README screenshots',
    description: 'Capture dashboard and task management screenshots and add them to the README.',
    status: 'Pending',
    priority: 'Low',
    dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Review accessibility and UX states',
    description: 'Confirm loading, empty, success, and error states are clear and user-friendly.',
    status: 'Pending',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Plan future enhancements',
    description: 'Document optional improvements like authentication, labels, and reminders for the next iteration.',
    status: 'Pending',
    priority: 'Low',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  },
];

const seed = async () => {
  try {
    await connectDB();

    const email = (process.env.SEED_EMAIL || 'demo@taskflow.local').trim().toLowerCase();
    const password = process.env.SEED_PASSWORD || 'demo1234';
    const name = process.env.SEED_NAME || 'Demo User';

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, password });
      console.log(`Created demo account: ${email} / ${password}`);
    } else {
      console.log(`Using existing account: ${email}`);
    }

    // Attach tasks created before authentication existed to this account
    const claimed = await Task.updateMany(
      { user: { $exists: false } },
      { $set: { user: user._id } }
    );
    if (claimed.modifiedCount > 0) {
      console.log(`Assigned ${claimed.modifiedCount} pre-existing task(s) to ${email}.`);
    }

    const existingTitles = await Task.find({
      user: user._id,
      title: { $in: sampleTasks.map((t) => t.title) },
    }).distinct('title');

    const toInsert = sampleTasks
      .filter((t) => !existingTitles.includes(t.title))
      .map((t) => ({ ...t, user: user._id }));

    if (toInsert.length === 0) {
      console.log('Sample tasks already exist for this account. No new data inserted.');
    } else {
      await Task.insertMany(toInsert);
      console.log(`Inserted ${toInsert.length} sample task(s). Skipped ${sampleTasks.length - toInsert.length} existing.`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
