const crypto= require("crypto")

//Generamos un codigo promocional aleatoriamente
const generarCodigoPromocional= ()=>{
    return crypto.randomBytes(16).toString("hex").toUpperCase();
};

//Calculamos el hash del código
const hashCodigoPromocional= (codigo) =>{
    return crypto
    .createHash("sha256")
    .update(codigo.trim().toUpperCase())
    .digest("hex")

}

module.exports= {
    generarCodigoPromocional,
    hashCodigoPromocional
}