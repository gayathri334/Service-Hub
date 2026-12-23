const prisma = require('../prisma');

// Get all active categories with their active subcategories
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
          include: {
            _count: {
              select: { services: true }
            }
          }
        }
      }
    });

    return res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve categories.' });
  }
};

// Admin: Get all categories including inactive
exports.getAdminCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        subcategories: {
          orderBy: { displayOrder: 'asc' }
        }
      }
    });

    return res.json({ success: true, categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve categories.' });
  }
};

// Admin: Create Category
exports.createCategory = async (req, res) => {
  try {
    const { name, slug, icon, description, imageUrl, displayOrder } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ success: false, message: 'Category name and slug are required.' });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        icon: icon || 'Folder',
        description,
        imageUrl,
        displayOrder: displayOrder ? parseInt(displayOrder) : 0
      }
    });

    return res.status(201).json({ success: true, category });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Failed to create category.', error: error.message });
  }
};

// Admin: Create Subcategory
exports.createSubcategory = async (req, res) => {
  try {
    const { categoryId, name, slug, description, icon, displayOrder } = req.body;
    if (!categoryId || !name || !slug) {
      return res.status(400).json({ success: false, message: 'CategoryId, name and slug are required.' });
    }

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        name,
        slug,
        description,
        icon: icon || 'Tag',
        displayOrder: displayOrder ? parseInt(displayOrder) : 0
      }
    });

    return res.status(201).json({ success: true, subcategory });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Failed to create subcategory.', error: error.message });
  }
};

// Admin: Update Category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, icon, description, displayOrder, isActive } = req.body;

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        icon,
        description,
        displayOrder: displayOrder !== undefined ? parseInt(displayOrder) : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined
      }
    });

    return res.json({ success: true, category });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Failed to update category.' });
  }
};
