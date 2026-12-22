const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, default: null },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true }
}, { timestamps: true });

productSchema.index({ title: "text", description: "text" });

// Shape the output so the existing frontend keeps working:
// id, category_id, category_name are always present.
productSchema.set("toJSON", {
    transform(doc, ret) {
        ret.id = String(ret._id);
        const cat = ret.category;
        ret.category_id = cat && cat._id ? String(cat._id) : cat ? String(cat) : null;
        ret.category_name = cat && cat.category_name ? cat.category_name : "";
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Product", productSchema);
