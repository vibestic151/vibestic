import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import admin from "firebase-admin";

// Set GOOGLE_APPLICATION_CREDENTIALS to a service-account JSON path in the server environment.
if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.applicationDefault() });
const app = express();
const uploadDir = path.resolve("uploads");
await mkdir(uploadDir,{recursive:true});
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1}});
const OWNER = "vibestic151@gmail.com";
async function ownerOnly(req:express.Request,res:express.Response,next:express.NextFunction){
  try{
    const h=req.header("authorization")||"";
    if(!h.startsWith("Bearer ")) return res.status(401).send("Missing Firebase ID token");
    const decoded=await admin.auth().verifyIdToken(h.slice(7),true);
    if(decoded.email?.toLowerCase()!==OWNER||!decoded.email_verified) return res.status(403).send("Owner access required");
    (req as any).ownerUid=decoded.uid; next();
  }catch{return res.status(401).send("Invalid or revoked Firebase ID token");}
}
app.post("/api/uploads",ownerOnly,upload.single("image"),async(req,res)=>{
  if(!req.file)return res.status(400).send("Image required");
  const detected=await fileTypeFromBuffer(req.file.buffer);
  if(!detected||!["image/jpeg","image/png","image/webp"].includes(detected.mime))return res.status(415).send("Only verified JPG, PNG or WebP images are accepted");
  const extension=String(detected.ext);
  const filename=`${randomUUID()}.${extension}`;
  const fs=await import("node:fs/promises");
  await fs.writeFile(path.join(uploadDir,filename),req.file.buffer,{flag:"wx"});
  res.status(201).json({filename,url:`/uploads/${filename}`});
});
app.delete("/api/uploads/:filename",ownerOnly,async(req,res)=>{
  const name=String(req.params.filename ?? "");
  if(!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name))return res.status(400).send("Invalid filename");
  try{await unlink(path.join(uploadDir,name));res.status(204).end()}catch{return res.status(404).send("File not found")}
});
app.use("/uploads",express.static(uploadDir,{dotfiles:"deny",index:false,fallthrough:false,maxAge:"1d"}));
app.get("/api/health",(_req,res)=>res.status(200).json({ok:true,service:"vibestic-api"}));
app.listen(Number(process.env.PORT||8787),()=>console.log("VIBESTIC API listening"));
