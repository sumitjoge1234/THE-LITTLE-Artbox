const mongoose = require("mongoose");

const ORDER_STATUSES = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];
const PAYMENT_METHODS = ["COD", "UPI", "CARD", "NETBANKING"];
const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    image: { type: String, default: null },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], validate: v => v.length > 0 },
    shippingAddress: {
        fullName: String, phone: String, line1: String, line2: String,
        city: String, state: String, pincode: String
    },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "Pending" },
    status: { type: String, enum: ORDER_STATUSES, default: "Placed", index: true },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    total: { type: Number, required: true },
    timeline: [{
        status: String,
        note: String,
        at: { type: Date, default: Date.now }
    }],
    cancelReason: { type: String, default: "" }
}, { timestamps: true });

orderSchema.set("toJSON", {
    transform(doc, ret) {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Order", orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
