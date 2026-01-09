CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    cedula VARCHAR(10) UNIQUE NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    clave VARCHAR(50) NOT NULL
);

create table materia (
id_materia SERIAL PRIMARY key,
nombre_materia VARCHAR(50) NOT NULL
);

ALTER TABLE usuarios ALTER COLUMN clave TYPE VARCHAR(255);

select * from materia 

select * from usuarios 