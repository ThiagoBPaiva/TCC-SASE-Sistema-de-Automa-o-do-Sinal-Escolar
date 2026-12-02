import { Communication } from '../config/communication';
import { User } from '../entites/User';
import { GroupTime } from "../entites/GroupTime"
import { Time } from '../entites/Time';

import { encryptingPassword, decryptPassword } from '../utils/hashPassword'
import { returnFunction } from '../interfaces/interfaceService'

import { Tables } from "../utils/enum/Tables"
import { Activity } from "../utils/enum/Activity";

import { z } from 'zod'
import { RowDataPacket } from 'mysql2';

const validationSignUser = z.object({
    password: z.string().min(6),
    email: z.email()
})

const validationGroupTime = z.object({
    groupTimeName: z.string().min(3),
})

const validationTime = z.object({
    id: z.string(),
    time: z.string().min(3).max(5)
})

const validationActivity = z.object({
    id: z.string().min(26).max(26),
    activity: z.enum(['on', 'off'])
})

const validationId = z.object({
    id: z.string().min(26).max(26)
})

function formatTime(time: string) {
    const [hours, minutes] = String(time).split(":");

    return `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;
}

export class AuthUserService extends Communication {
    public async getTimeFromGroupService(id: string): Promise<returnFunction> {
        try {
            const validation = validationId.safeParse({ id })
            const getTime = await this.DBGetValues(Tables.horarios, 'id_group', id)


            if (!validation.success) {
                throw new Error('Erro! Dados invalidos, por favor, tente novamente');
            }
            // console.log("passou aqui")

            return { code: 200, group: getTime }
        } catch (error) {
            return { code: 500, error: 'Get Time for Group Error.' };
        }
    }


    // Atualizar dados do usuário
    public async UpdateUserService(OldPassword: string, NewPassword: string, email: string): Promise<returnFunction> {
        try {
            const validation = validationSignUser.safeParse({ password: NewPassword, email: email });
            const getHashPassword = await this.DBGetAll(Tables.usuarios);
            const passwordCompare = await decryptPassword(OldPassword, getHashPassword![0].password_hash);

            if (!validation.success) {
                throw new Error('Erro! Dados invalidos, por favor digite os dados corretamente');
            }
            if (!passwordCompare) {
                return { code: 500, error: 'Senha invalida.' };
            }

            // Criptografando a senha
            const hashPassword = await encryptingPassword(NewPassword);
            const newUser = new User(email, hashPassword);

            this.DBUpdateUser(newUser);

            return { code: 201, message: 'User Created.' };
        } catch (error) {
            return { code: 500, error: 'Create User error.' };
        }
    }

    public async createNewGroupTime(groupName: string): Promise<returnFunction> {
        try {
            const validation = validationGroupTime.safeParse({ groupTimeName: groupName });
            const nameExistin = await this.DBGetValues(Tables.grupoDeHorarios, 'groupName', groupName);

            if (!validation.success) {
                return { code: 400, error: "Nome do grupo invalido ou insuficiente" };
            } if (nameExistin.length >= 1) {
                return { code: 400, error: "Grupo já registraro" };
            }

            const newGroup = new GroupTime(groupName, Activity.off);

            this.DBCreteaNewGroupTime(newGroup);

            return { code: 201, message: 'Group create' };
        } catch (error) {
            return { code: 500, error: `${error}` };
        }
    }

    // Ativar grupo
    public async activityGroupTime(id: string, activity: string): Promise<returnFunction> {
        try {
            const validation = validationActivity.safeParse({ id: id, activity: activity });
            const groupExisting = await this.DBGetValues(Tables.grupoDeHorarios, 'id', id);

            if (!validation.success) {
                return { code: 400, error: "Requisição negada, preenche as informações de forma correta!" };
            } if (groupExisting.length <= 0) {
                return { code: 404, error: "Grupo não encontrado" };
            } if (activity === 'on') {
                const vaidationGroupsStatus = await this.DBGetValues(Tables.grupoDeHorarios, 'activity', activity);

                if (vaidationGroupsStatus.length > 0) {
                    await this.DBActivityUpdate(vaidationGroupsStatus[0].id, "off");
                }
            }

            await this.DBActivityUpdate(id, activity);

            return { code: 200, message: `Group ${activity}` };
        } catch (error) {
            return { code: 500, error: `${error}` };
        }
    }

    public async createNewTime(idGroup: string, time: string): Promise<returnFunction> {
        try {
            const newDate = new Date();
            const [hora, minute] = time.split(":");
            newDate.setHours(
                Number(hora),
                Number(minute),
                0,
                0
            );
            const horarioArual = `${newDate.getHours()}:${newDate.getMinutes()}`;

            const validation = validationTime.safeParse({ id: idGroup, time: horarioArual });
            const timeExisti = await this.DBGetValues(Tables.horarios, 'time', horarioArual);
            const idGroupFromTime = await this.DBGetValues(Tables.horarios, 'id_group', idGroup)
            const groupTimeExisti = await this.DBGetValues(Tables.grupoDeHorarios, 'id', idGroup);

            for (let i = 0; i < idGroupFromTime.length; i++) {
                const formatTimeDb = formatTime(idGroupFromTime[i].time);
                if (formatTimeDb == time) {
                    return { code: 406, error: "Horário já cadastrado neste grupo de horário" }
                }
            }
            if (!validation.success) {
                return { code: 400, error: "Horário invalido, digite o horário da forma solicitada" };
            } else if (groupTimeExisti.length <= 0) {
                return { code: 406, error: "Grupo de horário inexistente, por favor, digite-o corretamente" };
            }

            const newTime = new Time(horarioArual, idGroup);
            console.log(newTime.getGroup(), newTime.getTime());
            this.DBCreateNewTime(newTime);

            return { code: 201, message: 'Time create' };
        } catch (error) {
            return { code: 500, error: `${error}` };
        }
    }

    public async getAllGroupTime(): Promise<returnFunction> {
        try {
            const getAllInfo = await this.DBGetAll(Tables.grupoDeHorarios);

            return { code: 200, group: getAllInfo }
        } catch (error) {
            return { code: 500, error: "Erro ao encontrar os grupos de horários" }
        }
    }

    public async getActivvvityGroup(): Promise<returnFunction> {
        try {
            const getActivityInfo = await this.DBGetValues(Tables.grupoDeHorarios, 'activity', 'on');

            return { code: 200, group: getActivityInfo };
        } catch (error) {
            return { code: 500, error: "Erro ao encontrar o grupo de horário ativo" }
        }
    }

    public async deletGroup(id: string): Promise<returnFunction> {
        try {
            const idValidation = validationId.safeParse({ id: id });

            if (!idValidation.success) {
                return { code: 400, error: "Requisição negada, preenche as informações de forma correta!" }
            }
            await this.DBDeleteGroup(id);

            const allGroup = await this.DBGetAll(Tables.grupoDeHorarios)
            const listGroups = await this.DBGetValues(Tables.grupoDeHorarios, 'id', allGroup[0].id);
            if (listGroups.length == 1) {
                await this.DBActivityUpdate(listGroups[0].id, 'on');
            }

            return { code: 200, message: "Grupo excluido com sucesso!" }
        } catch (error) {
            return { code: 500, error: `Erro ao deletar o grupo de horário: ${error}` };
        }
    }

    public async deletTime(id: string): Promise<returnFunction> {
        try {
            const idValidation = validationId.safeParse({ id: id });

            if (!idValidation.success) {
                return { code: 400, error: "Requisição negada, preenche as informações de forma correta!" }
            }
            await this.DBDeleteTime(id);

            return { code: 200, message: "Grupo excluido com sucesso!" }
        } catch (error) {
            return { code: 500, error: `Erro ao deletar o grupo de horário: ${error}` };
        }
    }
}
