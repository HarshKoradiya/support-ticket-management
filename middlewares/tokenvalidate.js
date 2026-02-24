import prisma from '../lib/prisma.js'
import jwt from 'jsonwebtoken'

const tokenvalidate = async(req,res,next)=>{
    const header = req.headers.authorization;

    if(header && header.startsWith('Bearer ')){
        const token = req.headers.authorization?.split(" ")[1];
        const decode =jwt.verify(token,process.env.SECRET_KEY)
        const user = await prisma.prisma.users.findFirst({
            where:{
                id:decode.userid
            }
        })
        if(user){
            next()
        }
        else{
            res.status(400).json({
                status : false,
                message : "Invalid Token"
            })
        }
    }
    else{
        res.status(401).json({
            status:false,
            message : "Unauthorize"
        })
    }

}

export default tokenvalidate