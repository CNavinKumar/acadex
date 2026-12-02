const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const materialRoutes = require('./routes/materials');
const categoryRoutes = require('./routes/categories');
const downloadRoutes = require('./routes/download');
const settingsRoutes = require('./routes/settings');

// Import models for seeding
const Category = require('./models/Category');
const Settings = require('./models/Settings');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Parse JSON & URL-encoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure upload folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Connect to Database
connectDB().then(() => {
  seedDatabase();
});

// Seed initial values if database is empty
async function seedDatabase() {
  try {
    // Seed default settings
    const settingsCount = await Settings.countDocuments();
    if (settingsCount === 0) {
      await Settings.create({
        websiteName: 'Acadex',
        logoUrl: '',
        downloadPassword: 'student123'
      });
      console.log('Seeded default settings: site Name "Acadex", password "student123"');
    }

    // Seed default categories
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      const defaults = [
        { name: 'Notes', slug: 'notes' },
        { name: 'Assignments', slug: 'assignments' },
        { name: 'Question Papers', slug: 'question-papers' },
        { name: 'Lab Manuals', slug: 'lab-manuals' },
        { name: 'PPT', slug: 'ppt' },
        { name: 'E-books', slug: 'e-books' }
      ];
      await Category.insertMany(defaults);
      console.log('Seeded default categories (Notes, Assignments, Question Papers, Lab Manuals, PPT, E-books)');
    }
  } catch (error) {
    console.error('Seeding database error:', error);
  }
}

// API Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/settings', settingsRoutes);

// Test Route
app.get('/', (req, res) => {
  res.send('Material Organization API is running...');
});

// Start listening
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
