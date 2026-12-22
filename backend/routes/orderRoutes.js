const router = require("express").Router();
const { userAuth, adminAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const c = require("../controllers/orderController");

// Customer
router.post("/", userAuth, asyncHandler(c.placeOrder));
router.get("/mine", userAuth, asyncHandler(c.myOrders));
router.get("/track/:orderNumber", asyncHandler(c.trackOrder));
router.get("/:id", userAuth, asyncHandler(c.getOrder));
router.put("/:id/cancel", userAuth, asyncHandler(c.cancelOrder));

// Admin
router.get("/admin/all", adminAuth, asyncHandler(c.adminListOrders));
router.put("/admin/:id", adminAuth, asyncHandler(c.adminUpdateOrder));

module.exports = router;
