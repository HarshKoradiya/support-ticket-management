import jwt from 'jsonwebtoken'
import express from 'express'
import tokenvalidate from '../middlewares/tokenvalidate.js';
import managerUserRoleMiddleware from '../middlewares/managerUserMiddleware.js';
import managerRoleMiddleware from '../middlewares/managerRoleMiddleware.js';
import prisma from '../lib/prisma.js';

const router = express.Router();

router.use('/',tokenvalidate)


router.post('/',managerUserRoleMiddleware,async(req,res)=>{
        
    try{
        const token =  req.headers.authorization?.split(" ")[1];
        const decode = jwt.verify(token,process.env.SECRET_KEY)        
        const body = req.body
        const title = body['title']
        const description = body['description']
        const priority = body['priority']
        const created_by = decode.userid
        const assigned_to = decode.userid

        const ticketId = await prisma.prisma.tickets.create({
            data:{
                title,
                description,
                priority,
                created_by,
                assigned_to
            }
        })

        const result = await prisma.prisma.tickets.findFirst({
            where:{
                id : ticketId.id
            },
            include:{
                users_tickets_assigned_toTousers:true,
                users_tickets_created_byTousers : true
            }
        })
        res.status(201).json({
            status : true,
            data : {
                id:result.id,
                title : result.title,
                status : result.status,
                priority : result.priority,
                created_by : result.users_tickets_created_byTousers,
                assigned_to : result.users_tickets_assigned_toTousers,
                created_at : result.created_at
            }
        })
    }
    catch(e){
        console.log(`error : ${e}`)
        res.status(500).json({
            status:false,
            message:e.toString()
        })
    }

})

router.get('/',async(req,res)=>{
    try{
        const token =  req.headers.authorization?.split(" ")[1];
        const decode = jwt.verify(token,process.env.SECRET_KEY)

        switch(decode.role_id){
            case 1:{
                const data = await prisma.prisma.tickets.findMany()
                res.status(200).json({
                    status:true,
                    data
                })
                break;
            }
            case 2:{
                const data = await prisma.prisma.tickets.findMany({
                    where:{
                        assigned_to : decode.userid
                    }
                })
                res.status(200).json({
                    status:true,
                    data
                })
                break;
            }
            case 3:{
                const data = await prisma.prisma.tickets.findMany({
                    where:{
                        created_by : decode.userid
                    }
                })
                res.status(200).json({
                    status:true,
                    data
                })
                break;
            }
        }

    }
    catch(e){
        console.log(`Error : ${e}`)
        res.status(500).json({
            status:false,
            message : e.toString()
        })
    }
})


router.delete('/:id',managerRoleMiddleware,async(req,res)=>{
    try{
        const id = req.params.id

        const data = await prisma.prisma.tickets.delete({
            where:{
                id:Number(id)
            }
        })

        res.status(204).json({
            status : true,
            message : "Ticket Deleted Successfully"
        })
    }
    catch(e){
        console.log(`Error : ${e}`)
        res.status(500).json({
            status:false,
            message:e.toString()
        })
    }

})

export default router;