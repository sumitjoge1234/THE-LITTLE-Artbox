const router = require("express").Router();
const { adminAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const c = require("../controllers/categoryController");

router.get("/", asyncHandler(c.getCategories));
router.post("/add", adminAuth, asyncHandler(c.addCategory));
router.put("/update/:id", adminAuth, asyncHandler(c.updateCategory));
router.delete("/delete/:id", adminAuth, asyncHandler(c.deleteCategory));

module.exports = router;
