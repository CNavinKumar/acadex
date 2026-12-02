const Material = require('../models/Material');
const Category = require('../models/Category');
const DownloadHistory = require('../models/DownloadHistory');
const fs = require('fs');
const path = require('path');

// Create Material
exports.createMaterial = async (req, res) => {
  try {
    const { title, subject, department, semester, year, category, description, status } = req.body;
    
    // Check if file is uploaded
    if (!req.files || !req.files['file'] || req.files['file'].length === 0) {
      return res.status(400).json({ success: false, message: 'Study material file is required' });
    }

    const file = req.files['file'][0];
    const thumbnail = req.files['thumbnail'] ? req.files['thumbnail'][0] : null;

    // Check category exists
    const catExists = await Category.findById(category);
    if (!catExists) {
      // Clean up uploaded files if category doesn't exist
      fs.unlinkSync(file.path);
      if (thumbnail) fs.unlinkSync(thumbnail.path);
      return res.status(400).json({ success: false, message: 'Invalid category specified' });
    }

    const material = await Material.create({
      title,
      subject,
      department,
      semester,
      year,
      category,
      description,
      status: status || 'Active',
      fileName: file.originalname,
      fileSize: file.size,
      fileUrl: `/uploads/${file.filename}`,
      thumbnailUrl: thumbnail ? `/uploads/${thumbnail.filename}` : '',
      uploadDate: new Date()
    });

    return res.status(201).json({ success: true, data: material });
  } catch (error) {
    // Cleanup files in case of error
    if (req.files) {
      if (req.files['file']) fs.unlinkSync(req.files['file'][0].path);
      if (req.files['thumbnail']) fs.unlinkSync(req.files['thumbnail'][0].path);
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Materials with Search, Filter & Pagination
exports.getMaterials = async (req, res) => {
  try {
    const {
      search,
      category,
      department,
      semester,
      year,
      status,
      sort = 'newest',
      page = 1,
      limit = 10,
      isAdmin = 'false'
    } = req.query;

    const query = {};

    // For students, restrict to Active materials
    if (isAdmin !== 'true') {
      query.status = 'Active';
    } else if (status) {
      query.status = status;
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Department filter
    if (department) {
      query.department = department;
    }

    // Semester filter
    if (semester) {
      query.semester = semester;
    }

    // Year filter
    if (year) {
      query.year = year;
    }

    // Search query (checks title, subject, department, semester)
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      
      // If we want to filter category as part of search, we need to find categories first
      const matchedCategories = await Category.find({ name: searchRegex }).select('_id');
      const categoryIds = matchedCategories.map(c => c._id);

      query.$or = [
        { title: searchRegex },
        { subject: searchRegex },
        { department: searchRegex },
        { semester: searchRegex },
        { category: { $in: categoryIds } }
      ];
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipNum = (pageNum - 1) * limitNum;

    // Sorting
    let sortOption = {};
    if (sort === 'newest') {
      sortOption = { uploadDate: -1 };
    } else if (sort === 'oldest') {
      sortOption = { uploadDate: 1 };
    } else if (sort === 'popular') {
      sortOption = { downloadsCount: -1 };
    } else {
      sortOption = { uploadDate: -1 };
    }

    const total = await Material.countDocuments(query);
    const materials = await Material.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skipNum)
      .limit(limitNum);

    return res.json({
      success: true,
      data: materials,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Material
exports.getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await Material.findById(id).populate('category', 'name slug');
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }
    return res.json({ success: true, data: material });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Material
exports.updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, department, semester, year, category, description, status } = req.body;

    const material = await Material.findById(id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    if (category) {
      const catExists = await Category.findById(category);
      if (!catExists) {
        return res.status(400).json({ success: false, message: 'Invalid category specified' });
      }
      material.category = category;
    }

    // Text fields
    if (title) material.title = title;
    if (subject) material.subject = subject;
    if (department) material.department = department;
    if (semester) material.semester = semester;
    if (year) material.year = year;
    if (description !== undefined) material.description = description;
    if (status) material.status = status;

    // File Updates
    if (req.files) {
      // Primary material file
      if (req.files['file'] && req.files['file'].length > 0) {
        const file = req.files['file'][0];
        // Delete old file
        const oldFilePath = path.join(__dirname, '..', material.fileUrl);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
        material.fileName = file.originalname;
        material.fileSize = file.size;
        material.fileUrl = `/uploads/${file.filename}`;
      }

      // Thumbnail file
      if (req.files['thumbnail'] && req.files['thumbnail'].length > 0) {
        const thumbnail = req.files['thumbnail'][0];
        // Delete old thumbnail
        if (material.thumbnailUrl) {
          const oldThumbPath = path.join(__dirname, '..', material.thumbnailUrl);
          if (fs.existsSync(oldThumbPath)) {
            fs.unlinkSync(oldThumbPath);
          }
        }
        material.thumbnailUrl = `/uploads/${thumbnail.filename}`;
      }
    }

    await material.save();
    const updated = await Material.findById(id).populate('category', 'name slug');
    return res.json({ success: true, message: 'Material updated successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Material
exports.deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await Material.findById(id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    // Delete primary file from disk
    const filePath = path.join(__dirname, '..', material.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete thumbnail from disk if exists
    if (material.thumbnailUrl) {
      const thumbPath = path.join(__dirname, '..', material.thumbnailUrl);
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }

    // Delete download history linked to this material
    await DownloadHistory.deleteMany({ materialId: id });
    await Material.findByIdAndDelete(id);

    return res.json({ success: true, message: 'Material deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Stats for Staff Dashboard
exports.getStats = async (req, res) => {
  try {
    const totalMaterials = await Material.countDocuments();
    const totalCategories = await Category.countDocuments();
    
    // Sum downloadCount from materials
    const materials = await Material.find().select('downloadsCount');
    const totalDownloads = materials.reduce((acc, curr) => acc + (curr.downloadsCount || 0), 0);

    // Recent uploads (last 5)
    const recentUploads = await Material.find()
      .populate('category', 'name')
      .sort({ uploadDate: -1 })
      .limit(5);

    // Download history log (last 10)
    const downloadLogs = await DownloadHistory.find()
      .populate({
        path: 'materialId',
        select: 'title subject department semester category',
        populate: { path: 'category', select: 'name' }
      })
      .sort({ downloadedAt: -1 })
      .limit(10);

    return res.json({
      success: true,
      stats: {
        totalMaterials,
        totalCategories,
        totalDownloads,
        recentUploads
      },
      downloadLogs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
