const express = require("express");
const cors = require("cors");
const user = require("./sample.json");
const fs = require("fs");


const app = express();
const PORT = 5000; // ✅ CHANGE PORT
app.use(express.json());
app.use(cors({
  origin:"http://localhost:5173",
  method:["GET","POST","PATCH","DELETE"]
}));

app.get("/user", (req, res) => {
  res.json(user);
});
app.delete("/user/:id",(req,res)=>{
  const userId=Number(req.params.id);
  const filteredUser=user.filter((users)=>
    users.id!==userId
  )
  fs.writeFile("./sample.json",JSON.stringify(filteredUser),(err,data)=>{
    return res.json(filteredUser);
  })
})
app.post("/user",(req,res)=>{
  let{name,age,city}=req.body;
  if(!name||!age||!city){
    return res.send("required all data");
  }
  let id=Date.now();
  user.push({id,name,age,city});
  fs.writeFile("./sample.json",JSON.stringify(user),(err,data)=>{
    return res.json({message:"data added successfully"})
  })
})
// PATCH (Edit user)
app.patch("/user/:id", (req, res) => {
  const userId = Number(req.params.id);
  const { name, age, city } = req.body;

  const index = user.findIndex(u => u.id === userId);
  if (index === -1) return res.status(404).json({ error: "User not found" });

  if (name) user[index].name = name;
  if (age) user[index].age = age;
  if (city) user[index].city = city;

  fs.writeFile("./sample.json", JSON.stringify(user, null, 2), (err) => {
    if(err) return res.status(500).json({ error: "Failed to update" });
    res.json(user[index]); // return updated user
  });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
