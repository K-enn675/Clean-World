const express = require("express");
const sql = require("mssql");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// conexión a bd sql
const config = {
    user: "sa",
    password: "iW79uxWq",
    server: "DESKTOP-EI3A2BT",
    database: "CleanWorld",
    options:{
        instanceName: "SQLEXPRESS",
        encrypt: false,
        trustServerCertificate: true
    }
};

// ruta para la bd
app.get("/usuarios", async (req, res) =>{
    try{
        await sql.connect(config);
        const result = await sql.query`SELECT * FROM usuario`;
        res.json(result.recordset);
    } catch (error){
        res.send(error);
    }
});
app.post("/login", async (req,res)=>{
    const { telefono, contraseña } = req.body;

    await sql.connect(config);

    const result = await sql.query`
        SELECT * FROM usuario
        WHERE Telefono = ${telefono}
        AND Contraseña = ${contraseña}
    `;

    if(result.recordset.length > 0){
    res.json({
        success: true,
        nombre: result.recordset[0].Nombre,
        id: result.recordset[0].id_usuario
    });
    }else{
        res.json({ success:false });
    }
});
app.post("/registro", async (req, res) =>{
    try {
        const { nombre, telefono, contraseña } = req.body;

        await sql.connect(config);

        await sql.query`
            INSERT INTO usuario (Nombre, Telefono, Contraseña)
            VALUES (${nombre}, ${telefono}, ${contraseña})
        `;

        res.send("Usuario registrado");
    } catch (error) {
        console.log(error);
        res.send("Error");
    }
});
app.post("/crear-reporte", async (req, res) => {
  try {
    const { descripcion, ubicacion, imagen, id_usuario } = req.body;
    await sql.connect(config);
    await sql.query`
      INSERT INTO reporte
      (id_creador, Categoria, ImagenAntes, Descripcion, Ubicacion)
      VALUES (${id_usuario}, 'Basura', ${imagen}, ${descripcion}, ${ubicacion})
    `;
    res.send("Reporte creado");
  } catch (error) {
    console.log(error);
    res.send("Error al crear reporte");
  }
  app.post("/login", async (req,res)=>{
    const { telefono, contraseña } = req.body;
    await sql.connect(config);
    const result = await sql.query`
        SELECT * FROM usuario
        WHERE Telefono = ${telefono}
        AND Contraseña = ${contraseña}
    `;
    if(result.recordset.length > 0){
        res.json({
            success: true,
            nombre: result.recordset[0].Nombre,
            id: result.recordset[0].id_usuario
        });
    }else{
        res.json({ success:false });
    }
});
});
app.get("/reportes", async (req, res) => {
  try {
    await sql.connect(config);
    const result = await sql.query`
      SELECT r.*, u.Nombre
      FROM reporte r
      JOIN usuario u ON r.id_creador = u.id_usuario
      ORDER BY r.FechayHora DESC
    `;
    res.json(result.recordset);
  } catch (error) {
    console.log(error);
    res.send("Error al obtener reportes");
  }
});
//encendido del servidor
app.listen(3000, () =>{
    console.log("Servidor corriendo en puerto 3000");
});