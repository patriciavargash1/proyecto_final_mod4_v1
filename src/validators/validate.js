function validate(schema, target = 'body'){
    return (req, res, next) => {
        const data = req[target]; //body,quuery, params, etc

        //PAso 1: Validar que exista datos
        if (!data || Object.keys(data).length === 0) {
            return res.status(400).json({
                msg: `El ${target} no puede estar vacio`,
            });
        }

        //Paso 2: Validar contra el esquema con opciones
        const {error, value} = schema.validate(data,{
            abortEarly: false, // No detenerse en el primer error, mostrar todo
            stripUnknown: true, // Eliminar campos non definidos en el esquema

        });

        //Paso 3: si hay errores de validacion, devolver 400 con mensajes claros
        if(error){
            return res.status(400).json({
                message: `Error de valiacion en ${target}`,
                errors: error.details.map((err)=> err.message),
            });
        }

        //Paso 4: reeemplazar el objeto original con los datos validados y limpios
        req[target] = value;
        next();
    };
}

export default validate;