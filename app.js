const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Task = require("./models/task.js")
const User = require("./models/user.js")
const session = require("express-session");
const bcrypt = require("bcrypt")
const saltRounds = 12;

mongoose.connect("mongodb://localhost:27017/taskDB").then(()=> {
    console.log('成功連結mongoDB....');
}).catch((e)=>{
    console.log(e);
})

app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(session({secret: "mySecretKey", resave: false, saveUninitialized: false}))

const verifyUser = (req, res, next) => {
    if(req.session.userId) {
        return next();
    } else {
        return res.status(401).send("Unauthorized")
    }
}

// 註冊
app.post("/users/register", async (req, res) => {
    try {
        const { username, password } = req.body;
        let user = await User.findOne({ username }).exec();
        if (user) return res.status(400).send("使用者已存在");
        const hash = await bcrypt.hash(password, saltRounds);
        const newUser = new User({ username, password: hash });
        await newUser.save();
        return res.send("註冊成功");
    } catch (e) {
        return res.status(400).send(e.message);
    }
});

// 登入
app.post("/users/login", async(req, res) => {
    try{
        let { username, password } = req.body;
        let user = await User.findOne({ username }).exec();
        if(!user) {
            return res.send("帳號或密碼錯誤");
        } else {
            let result = await bcrypt.compare(password, user.password)  
            if (result) {
                req.session.userId = user._id;
                return res.send("登入成功");
            } else {
                return res.send("帳號或密碼錯誤");
            }
        } 
    } catch (e) {
        return res.status(400).send(e.message);
    }
})

// 登出
app.post("/users/logout", (req, res) => {
    req.session.destroy(() => {
    res.send("登出成功");
  });
})

// 取得所有任務
app.get("/tasks", verifyUser, async(req, res) => {
    try{
        let tasks = await Task.find({}).exec();
        return res.send(tasks);
    } catch (e) {
        return res.status(500).send("取得任務失敗");
    }
})

// 取得單一任務
app.get("/tasks/:id", verifyUser, async(req, res) => {
    try{
        let task = await Task.findById(req.params.id).exec();
        return res.send(task);
    } catch (e) {
        return res.status(500).send("取得任務失敗");
    }
})

// 建立新任務
app.post("/tasks", verifyUser, async(req, res) => {
    let { title, priority, points, bonus } = req.body;
    try{
        let newTask = new Task({ title, priority,  reward: { points, bonus }});
        let savedTask = await newTask.save()
        return res.send({ msg: "任務建立成功", data:savedTask });
    } catch (e) {
        return res.status(400).send(e.message);
    }
})

// 完整更新任務（PUT)
app.put("/tasks/:id", verifyUser, async(req, res) => {
    let { title, priority, points, bonus } = req.body;
    try{
        let updatedTask = await Task.findOneAndUpdate({ _id: req.params.id }, { title, priority, reward: { points, bonus }},
             { new: true, runValidators: true, overwrite: true }).exec();
        return res.send({ msg: "任務已更新", data:updatedTask });
    } catch (e) {
        return res.status(400).send(e.message);
    }
})

class UpdateObject {
    setProperty(key, value) {
        if (key === "points" || key === "bonus") {
        this[`reward.${key}`] = value;
        } else {
        this[key] = value;
        }
    }
}

// 局部更新任務（PATCH）
app.patch("/tasks/:id", verifyUser, async(req, res) => {
    try{
        const updateObj = new UpdateObject();
        for (let property in req.body) {
            updateObj.setProperty(property, req.body[property]);
        }
        let updatedTask = await Task.findOneAndUpdate({ _id: req.params.id }, updateObj,
             { new: true, runValidators: true });
        return res.send({ msg: "任務已部分更新", data: updatedTask });
    } catch (e) {
        return res.status(400).send(e.message);
    }
})

// 刪除任務
app.delete("/tasks/:id", verifyUser, async (req, res) => {
    try{
        let deleteResult = await Task.deleteOne({ _id: req.params.id })
        return res.send(deleteResult)
    } catch (e) {
        return res.status(500).send("刪除任務失敗");
    }
})

app.listen(3000, ()=>{
    console.log("伺服器正在聆聽port 3000")
})