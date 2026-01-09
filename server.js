// Import required packages
const express = require('express');
const fs = require('fs');
const path = require('path');

// Initialize Express app
const app = express();

// Middleware setup
app.use(express.json()); 

// path defined
const productsFilePath = path.join(__dirname, 'products.json');

// ==================== HELPER FUNCTIONS ====================

// Function to read products from JSON file
const readProducts = () => {
  try {
    const data = fs.readFileSync(productsFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading products file:', error);
    return [];
  }
};

// Function to write products to JSON file
const writeProducts = (products) => {
  try {
    fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing to products file:', error);
    return false;
  }
};

// API ENDPOINTS 

// GET endpoint - Retrieve all products
app.get('/getProducts', (req, res) => {
  try {
    const products = readProducts();
    res.status(200).json({
      success: true,
      message: 'Products retrieved successfully',
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving products',
      error: error.message
    });
  }
});

// GET endpoint - Get products by category
app.get('/getProductsByCategory/:category', (req, res) => {
  try {
    const { category } = req.params;
    const products = readProducts();
    
    // Filter products by category (case-insensitive)
    const filteredProducts = products.filter(p => 
      p.category.toLowerCase() === category.toLowerCase()
    );

    if (filteredProducts.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No products found in category: ${category}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Products in category '${category}' retrieved successfully`,
      data: filteredProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving products by category',
      error: error.message
    });
  }
});

// GET endpoint - Get all unique categories
app.get('/getCategories', (req, res) => {
  try {
    const products = readProducts();
    
    // Extract unique categories
    const categories = [...new Set(products.map(p => p.category))];

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving categories',
      error: error.message
    });
  }
});

// GET endpoint - Get all unique brands
app.get('/getBrands', (req, res) => {
  try {
    const products = readProducts();
    
    // Extract unique brands
    const brands = [...new Set(products.map(p => p.brand))];

    res.status(200).json({
      success: true,
      message: 'Brands retrieved successfully',
      data: brands
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving brands',
      error: error.message
    });
  }
});

// GET endpoint - Get products by brand
app.get('/getProductsByBrand/:brand', (req, res) => {
  try {
    const { brand } = req.params;
    const products = readProducts();
    
    // Filter products by brand 
    const filteredProducts = products.filter(p => 
      p.brand.toLowerCase() === brand.toLowerCase()
    );

    if (filteredProducts.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No products found for brand: ${brand}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Products from brand '${brand}' retrieved successfully`,
      data: filteredProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving products by brand',
      error: error.message
    });
  }
});

// GET endpoint 
app.get('/getLowStockProducts', (req, res) => {
  try {
    const products = readProducts();
    
    // Filter products with low stock
    const lowStockProducts = products.filter(p => p.quantity < 20 && p.quantity > 0);

    res.status(200).json({
      success: true,
      message: 'Low stock products retrieved successfully',
      data: lowStockProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving low stock products',
      error: error.message
    });
  }
});

// POST endpoint - Add a new product
app.post('/addProduct', (req, res) => {
  try {
    // Extract data from request body
    const { productId, productName, description, category, brand, quantity, Stock } = req.body;

    // Validate required fields
    if (!productId || !productName || !description || !category || !brand || quantity === undefined || Stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: productId, productName, description, category, brand, quantity, Stock'
      });
    }

    // Read existing products
    const products = readProducts();

    // Check if productId already exists
    const productExists = products.some(p => p.productId === productId);
    if (productExists) {
      return res.status(400).json({
        success: false,
        message: `Product with ID ${productId} already exists`
      });
    }

    // Create new product object
    const newProduct = {
      productId: parseInt(productId),
      productName,
      description,
      category,
      brand,
      quantity: parseInt(quantity),
      Stock: Boolean(Stock)
    };

    // Add new product to array
    products.push(newProduct);

    // Write updated products to file
    if (writeProducts(products)) {
      res.status(201).json({
        success: true,
        message: 'Product added successfully',
        data: newProduct
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error saving product to file'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding product',
      error: error.message
    });
  }
});

// DELETE endpoint - Delete a product by ID
app.delete('/deleteProduct', (req, res) => {
  try {
    // Get productId from request body or params
    const productId = req.body.productId || req.params.productId;

    // Validate productId
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide productId in request body or params'
      });
    }

    // Read products
    const products = readProducts();

    // Find product to delete
    const productIndex = products.findIndex(p => p.productId === parseInt(productId));

    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${productId} not found`
      });
    }

    // Store deleted product info
    const deletedProduct = products[productIndex];

    // Remove product from array
    products.splice(productIndex, 1);

    // Write updated products to file
    if (writeProducts(products)) {
      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
        data: deletedProduct
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error deleting product'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
});

// PUT endpoint - Update a product by ID
app.put('/updateProduct', (req, res) => {
  try {
    // Get productId from request body or params
    const productId = req.body.productId || req.params.productId;

    // Validate productId
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide productId in request body or params'
      });
    }

    // Read products
    const products = readProducts();

    // Find product to update
    const product = products.find(p => p.productId === parseInt(productId));

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${productId} not found`
      });
    }

    // Update fields if provided in request body
    if (req.body.productName) product.productName = req.body.productName;
    if (req.body.description) product.description = req.body.description;
    if (req.body.category) product.category = req.body.category;
    if (req.body.brand) product.brand = req.body.brand;
    if (req.body.quantity !== undefined) product.quantity = parseInt(req.body.quantity);
    if (req.body.Stock !== undefined) product.Stock = req.body.Stock;

    // Write updated products to file
    if (writeProducts(products)) {
      res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: product
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error updating product'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
});

//SERVER SETUP

// Port defined here
const PORT = process.env.PORT || 3000;

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Available endpoints:\n');
  console.log('PRODUCT MANAGEMENT:');
  console.log('  GET    /getProducts');
  console.log('  POST   /addProduct');
  console.log('  DELETE /deleteProduct');
  console.log('  PUT    /updateProduct\n');
  console.log('CATEGORY MANAGEMENT:');
  console.log('  GET    /getCategories');
  console.log('  GET    /getProductsByCategory/:category\n');
  console.log('BRAND MANAGEMENT:');
  console.log('  GET    /getBrands');
  console.log('  GET    /getProductsByBrand/:brand\n');
  console.log('STOCK MANAGEMENT:');
  console.log('  GET    /getLowStockProducts\n');
});