import express from 'express';

const app = express();
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    console.log("hello Satya.....")
})

app.listen(PORT, ()=>{
    console.log("server is run port no. 8080")
})