import express from 'express'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'

const router = express.Router();


router.post('/login',async(req,res)=>{
    try{
        const email = req.body['email'];
        const password = req.body['password'];

        const user = await prisma.prisma.users.findFirst({
            where:{
                email : email,
            },
            select:{id:true,email:true,role_id : true,password:true}
        })

        if(user){
            bcrypt.compare(password,user.password,(err,isCompared)=>{
                if(!isCompared){
                    res.status(400).json({
                        status:false,
                        message : "Invalid Credencials"
                    })
                }
                else{
                    const payload = {
                        userid : user.id,
                        email : user.email,
                        role_id : user.role_id
                    }
        
                    const token = jwt.sign(payload,process.env.SECRET_KEY)
        
                    res.json({
                        status:true,
                        data :{
                            token
                        }
                    }).status(200)
                }
            })
        }    
        else{
            res.status(404).json({
                status:false,
                message:"User Not found"
            })
        }

    
    }
    catch(e){
        console.log(`Error : ${e}`)
        res.json({
            status : false,
            message : e
        }).status(500)
    }
    
})



export default router