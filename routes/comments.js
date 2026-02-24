import express from 'express'
import jwt from 'jsonwebtoken'

import tokenvalidate from '../middlewares/tokenvalidate'
import prisma from '../lib/prisma'

const router = express.Router()

router.use("/",tokenvalidate)

router.post("/tickets/:id/comments",async(req,res)=>{
    try{
        const token =  req.headers.authorization?.split(" ")[1];
        const decode = jwt.verify(token,process.env.SECRET_KEY)
        const body = req.body
        const ticketId = req.params.id
        const comment = body['comment']

        const commentId = await prisma.prisma.ticket_comments.create({
            data:{
                comment,
                ticket_id:Number(ticketId),
                user_id : decode.userid,
            }
        })

        const data = await prisma.prisma.ticket_comments.findFirst({
            where:{
                id : commentId.id
            },
            include:{
                users_ticket_comments_ticket_idTousers:true
            }
        })
        res.status(201).json({
            status : true,
            data : {
                id:data.id,
                comment : data.comment,
                user : data.users_ticket_comments_ticket_idTousers
            }
        })
    }
    catch(e){
        console.log(e)
        res.status(500).json({
            status:false,
            message:e.toString()
        })
    }
})

export default router