import { partDataBase } from "./db";
import { RowDataPacket, ResultSetHeader } from 'mysql2'

import { User } from "../entites/User";
import { GroupTime } from "../entites/GroupTime";
import { Time } from "../entites/Time";
import { Tables } from "../utils/enum/Tables"

import { ulid } from "ulid"


export class Communication {
    // private id = ulid();
    constructor() { }

    //--------------------------------------------------------------
    // -------------------- Pesquisa universal ---------------------
    //--------------------------------------------------------------

    protected async DBGetAll(table: Tables): Promise<RowDataPacket[]> {
        try {
            const codeDb: string = `SELECT * FROM ${table}`;

            const [rows] = await partDataBase.execute<RowDataPacket[]>(codeDb);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao encontrar a informação pedida: ${error}`);
        }
    }

    protected async DBGetValues(table: Tables, coluns: string, value: string): Promise<RowDataPacket[]> {
        try {
            const codeDb: string = `SELECT * FROM ${table} WHERE ${coluns} = ?`;

            const [rows] = await partDataBase.execute<RowDataPacket[]>(codeDb, [value]);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao encontrar a informação pedida: ${error}`);
        }
    }

    //------------------------------------------------------------
    // -------------------- PARTE DO USUÁRIO ---------------------
    //------------------------------------------------------------

    // Criar um novo usuário
    public async DBUpdateUser(user: User): Promise<ResultSetHeader> {
        try {
            const idGetUser: string = "SELECT id FROM Usuarios";
            const [getId] = await partDataBase.execute<RowDataPacket[]>(idGetUser)
            const codeDb: string = "UPDATE Usuarios SET email = ?, password_hash = ? WHERE id = ?"
            const valeus: Array<string> = [user.getEmail(), user.getPassword(), getId[0].id];

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb, valeus);

            return rows;
        } catch (error) {
            throw new Error(`Erro encontrado ao inserir um usuario ao banco de dados: ${error}`);
        }
    }

    // Buscar por usuario em login
    public async DBSelectUser(email: string, password: string): Promise<RowDataPacket[]> {
        try {
            const codeDb: string = "select * from Usuarios where email = ?, password = ?";
            const values: Array<string> = [email, password];

            const [rows] = await partDataBase.execute<RowDataPacket[]>(codeDb, values);

            return rows;
        } catch (error) {
            throw new Error(`Erro encontrado ao buscar por um usuario no banco de dados: ${error}`);
        }
    }

    // Buscar por usuário por meio de senha
    public async GetUserAll(passwod: string): Promise<RowDataPacket[]> {
        try {
            const codeDb: string = "SELECT * FROM Usuarios WHERE password_hash = ?";

            const [rows] = await partDataBase.execute<RowDataPacket[]>(codeDb, [passwod]);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao buscar usuário pela senha: ${error}`);

        }
    }

    // Buscar por usuário validação
    public async DBGetDateUser(email: string): Promise<RowDataPacket[]> {
        try {
            const codeDb: string = "SELECT * FROM Usuarios WHERE email = ?";

            const [rows] = await partDataBase.execute<RowDataPacket[]>(codeDb, [email]);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao puxar os dados do usuario: ${error}`);
        }
    }


    // ----------------------------------------------------------------------
    //-------------------- PARTE DOS GRUPOS DE HORÁRIOS ---------------------
    // ----------------------------------------------------------------------

    public async DBCreteaNewGroupTime(group: GroupTime): Promise<ResultSetHeader> {
        try {
            const codeDb: string = "INSERT INTO Grupo_de_Horarios (id, groupName, activity) VALUES (?, ?, ?)";
            const result: Array<string> = [ulid(), group.getNameGroup(), group.getActivity()];

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb, result);

            return rows;
        } catch (error) {
            throw new Error(`Erro encontrado ao inserir um grupo de horarios ao banco de dados: ${error}`);
        }
    }

    public async DBActivityUpdate(id: string, activity: string): Promise<ResultSetHeader> {
        try {
            const codeDb: string = "UPDATE Grupo_de_Horarios SET activity = ? WHERE id = ?";
            const values: Array<string> = [activity, id];

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb, values);

            return rows;
        } catch (error) {
            throw new Error(`Erro encontrado ao ativar/desativar o grupo. ${error}`);
        }
    }

    public async DBDeleteGroup(id: string): Promise<ResultSetHeader> {
        try {
            const codeDb1: string = "DELETE Horarios FROM Horarios  WHERE id_group = ?";
            const codeDb2: string = "DELETE FROM Grupo_de_Horarios  WHERE id = ?";

            await partDataBase.execute<ResultSetHeader>(codeDb1, [id])

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb2, [id]);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao deletar o grupo de horários. ${error}`);
        }
    }

    public async DBDeleteTime(id: string): Promise<ResultSetHeader> {
        try {
            const codeDb: string = "DELETE Horarios FROM Horarios  WHERE id = ?";

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb, [id]);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao deletar o grupo de horários. ${error}`);
        }
    }

    // ------------------------------------------------------------
    //-------------------- PARTE DOS HORÁRIOS ---------------------
    // ------------------------------------------------------------

    public async DBCreateNewTime(time: Time): Promise<ResultSetHeader> {
        try {
            const codeDb: string = "INSERT INTO Horarios (id, id_group, time) VALUES (?, ?, ?)";
            const values: Array<string> = [ulid(), time.getGroup(), time.getTime()];

            const [rows] = await partDataBase.execute<ResultSetHeader>(codeDb, values);

            return rows;
        } catch (error) {
            throw new Error(`Erro ao criar um novo horario: ${error}`);
        }
    }
}
