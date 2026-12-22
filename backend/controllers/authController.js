const bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'); const {pool}=require('../config/db'); const HttpError=require('../utils/httpError');
const publicUser=u=>({id:u.id,name:u.name,email:u.email,phone:u.phone}); const token=u=>jwt.sign({id:String(u.id),role:'user'},process.env.JWT_SECRET,{expiresIn:'30d'});
exports.register=async(req,res)=>{const {name,email,password,phone=''}=req.body;if(!name||!email||!password)throw new HttpError(400,'Name, email and password are required');if(password.length<6)throw new HttpError(400,'Password must be at least 6 characters');try{const [r]=await pool.execute('INSERT INTO users(name,email,phone,password) VALUES(?,?,?,?)',[name.trim(),email.trim().toLowerCase(),phone,await bcrypt.hash(password,10)]);const u={id:r.insertId,name,email:email.trim().toLowerCase(),phone};res.status(201).json({success:true,token:token(u),user:publicUser(u)});}catch(e){if(e.code==='ER_DUP_ENTRY')throw new HttpError(400,'An account with this email already exists');throw e;}};
exports.login=async(req,res)=>{const {email,password}=req.body;if(!email||!password)throw new HttpError(400,'Email and password are required');const [rows]=await pool.execute('SELECT * FROM users WHERE email=? LIMIT 1',[email.trim().toLowerCase()]);const u=rows[0];if(!u||!(await bcrypt.compare(password,u.password)))throw new HttpError(401,'Invalid email or password');res.json({success:true,token:token(u),user:publicUser(u)});};
exports.adminLogin=(req,res)=>{const {email,password}=req.body;if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD||!process.env.JWT_SECRET)throw new HttpError(500,'Admin authentication is not configured');if(email?.trim().toLowerCase()!==process.env.ADMIN_EMAIL.trim().toLowerCase()||password!==process.env.ADMIN_PASSWORD)throw new HttpError(401,'Invalid email or password');res.json({success:true,message:'Admin login successful',token:jwt.sign({email:process.env.ADMIN_EMAIL,role:'admin'},process.env.JWT_SECRET,{expiresIn:'8h'})});};
exports.me=async(req,res)=>{const [u]=await pool.execute('SELECT id,name,email,phone FROM users WHERE id=?',[req.auth.id]);if(!u.length)throw new HttpError(404,'User not found');const [a]=await pool.execute('SELECT id AS _id,full_name AS fullName,phone,line1,line2,city,state,pincode FROM addresses WHERE user_id=? ORDER BY id DESC',[req.auth.id]);res.json({success:true,user:{...u[0],addresses:a}});};

function address(b){for(const k of ['fullName','phone','line1','city','state','pincode'])if(!b[k]?.toString().trim())throw new HttpError(400,`${k} is required`);if(!/^\d{6}$/.test(String(b.pincode)))throw new HttpError(400,'Pincode must be 6 digits');return [b.fullName,b.phone,b.line1,b.line2||'',b.city,b.state,String(b.pincode)];}
exports.addAddress = async (req, res) => {

    await pool.execute(
        `INSERT INTO addresses
        (user_id, full_name, phone, line1, line2, city, state, pincode)
        VALUES (?,?,?,?,?,?,?,?)`,
        [
            req.auth.id,
            ...address(req.body)
        ]
    );

    // Latest address list load karo
    const [addresses] = await pool.execute(
        `SELECT
            id AS _id,
            full_name AS fullName,
            phone,
            line1,
            line2,
            city,
            state,
            pincode
        FROM addresses
        WHERE user_id = ?
        ORDER BY id DESC`,
        [req.auth.id]
    );

    res.status(201).json({
        success: true,
        message: "Address saved successfully.",
        addresses
    });

};
exports.updateAddress=async(req,res)=>{const [r]=await pool.execute('UPDATE addresses SET full_name=?,phone=?,line1=?,line2=?,city=?,state=?,pincode=? WHERE id=? AND user_id=?',[...address(req.body),req.params.addressId,req.auth.id]);if(!r.affectedRows)throw new HttpError(404,'Address not found');res.json({success:true,message:'Address updated'});};
exports.deleteAddress=async(req,res)=>{const [r]=await pool.execute('DELETE FROM addresses WHERE id=? AND user_id=?',[req.params.addressId,req.auth.id]);if(!r.affectedRows)throw new HttpError(404,'Address not found');res.json({success:true,message:'Address removed'});};
