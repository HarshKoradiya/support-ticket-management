import jwt from 'jsonwebtoken'

const managerRoleMiddleware = (req,res,next)=>{
    const token = req.headers.authorization?.split(" ")[1];
    const decode =jwt.verify(token,process.env.SECRET_KEY)
    if(decode.role_id === 1){
        next()
    }
    else{
        res.status(403).json({
            status:false,
            message:"You Are not authorize for this route."
        })
    }
}

export default managerRoleMiddleware;