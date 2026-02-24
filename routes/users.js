import express from 'express'
import tokenvalidate from '../middlewares/tokenvalidate.js'
import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import { body,validationResult } from 'express-validator'
import managerRoleMiddleware from '../middlewares/managerRoleMiddleware.js'

const router = express.Router()


router.get('/',tokenvalidate,managerRoleMiddleware,async(req,res)=>{
    const data = await prisma.prisma.users.findMany({include:{
        roles:true
    }});

    const final = []
    data.forEach((data)=>{
        final.push({
            id:data.id,
            name:data.name,
            email:data.email,
            role:data.roles,
            created_at : data.created_at
        })
    })
    
    res.status(200).json({
        status:true,
        data:final
    }) 
})

router.post('/',tokenvalidate,managerRoleMiddleware,async(req,res)=>{
    
    try{
        const body = req.body
        const name = body.name
        const email = body.email
        const password = body['password']
        const role = body['role']
        const hashedPassword = await bcrypt.hash(password,Number(process.env.SALT_ROUND))
        console.log(`Hashed Password : ${hashedPassword}`)
        const roleID = await prisma.prisma.roles.findFirst({
            where : {
                name : role
            },
            select:{
                id:true
            }
        })

        const newUserId = await prisma.prisma.users.create({
            data:{
                name:name,
                email:email,
                password:hashedPassword,
                role_id : roleID.id
            }
        })

        res.status(201).json({
            status:true,
            data: newUserId 
        })
    }
    catch(e){
        console.log(`Error : ${e}`)
        res.status(500).json({
            status:false,
            message:e
        })
     }
})


export default router