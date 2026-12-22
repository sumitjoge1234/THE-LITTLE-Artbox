const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
    category_name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true, default: "" }
}, { timestamps: true });

categorySchema.set("toJSON", {
    transform(doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Category", categorySchema);
