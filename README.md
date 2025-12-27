# Node.js 任務管理 RESTful API

## 介紹
這是一個使用 Node.js 與 Express 建立的後端 RESTful API 專案，
主要用來練習後端常見的 API 設計、CRUD 操作，以及使用 Session 的登入驗證流程。


## 使用技術

* Node.js
* Express
* MongoDB
* Mongoose
* express-session
* bcrypt


## 專案功能

* 使用者註冊 / 登入 / 登出
* 任務（Task）資源的 CRUD 操作
* 使用 Middleware 保護需登入的 API 路由
* 使用 bcrypt 進行密碼雜湊，避免明文儲存密碼


## API 路由說明

### 使用者相關
* `POST /users/register`  
  註冊新使用者

* `POST /users/login`  
  使用者登入

* `POST /users/logout`  
  使用者登出


### 任務相關（需登入）
* `GET /tasks`  
  取得所有任務

* `GET /tasks/:id`  
  取得單一任務

* `POST /tasks`  
  建立新任務

* `PUT /tasks/:id`  
  完整更新任務資料

* `PATCH /tasks/:id`  
  局部更新任務資料

* `DELETE /tasks/:id`  
  刪除任務
