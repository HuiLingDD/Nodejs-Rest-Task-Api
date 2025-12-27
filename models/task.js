const mongoose = require("mongoose");
const { Schema } = mongoose;

const taskSchema = new Schema({ 
    title: { type: String, required: true, minlength:2 },
    priority: { type: Number,  default: 3, min:1, max:5,  },
    reward: {
        points: { type:Number, min: 0, max:1000, default: 0},
        bonus: { type: Number, min: 0, default: 0 }
    },
});

module.exports = mongoose.model("Task", taskSchema);