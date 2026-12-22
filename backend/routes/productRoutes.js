const router = require("express").Router();
const upload = require("../middleware/upload");
const { adminAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const c = require("../controllers/productController");

router.get("/", asyncHandler(c.getProducts));
router.post("/add", adminAuth, upload.single("image"), asyncHandler(c.addProduct));
router.get("/:id", asyncHandler(c.getSingleProduct));
router.put("/update/:id", adminAuth, upload.single("image"), asyncHandler(c.updateProduct));
router.delete("/delete/:id", adminAuth, asyncHandler(c.deleteProduct));

module.exports = router;
