import { Request, Response } from 'express'
import path from 'path'
// ------
import { AuthUserService } from "../service/AuthUserService"
import { arduino } from '../app';


export class AuthConstrollers {
    private authUserService: AuthUserService;
    constructor() {
        this.authUserService = new AuthUserService();
    }

    // PRIVATE METHODES ------------------

    // LAYOUT ----------------------------

    public async homePage(req: Request, res: Response): Promise<void> {
        res.status(200).sendFile(
            path.join(__dirname, "../../../frontend/public/pages/home.html")
        )
    }

    public async getSignUp(req: Request, res: Response): Promise<void> {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/signUp.html")
        )
    }

    public getCreateGroup(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/groupTimeCreate.html")
        );
    }

    public getCreateTime(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/createTime.html")
        );
    }

    public getGroupTime(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/groupTime.html")
        )
    }

    public getTimeFromGroup(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/viewTimeForGroup.html")
        )
    }

    public getUpdateActivity(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/activation.html")
        )
    }

    public getUserUpdate(req: Request, res: Response): void {
        res.sendFile(
            path.join(__dirname, "../../../frontend/public/pages/users.html")
        )
    }

    // GET METHODES ----------------------

    async getArduinoCommunication(req: Request, res: Response): Promise<void> {
        try {
            const status = arduino.validationPort();

            res.status(200).json(status);
        } catch (erro) {
            console.error("Erro ao consultar o Arduino:", erro);

            res.status(500).json({
                message: "Erro interno ao consultar o Arduino."
            });
        }
    }

    async getAllGroupTime(req: Request, res: Response): Promise<void> {
        const resultService = await this.authUserService.getAllGroupTime();
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return;
        }

        res.status(resultService.code).json(
            resultService.group
        );
    }

    async getActivityGroupTime(req: Request, res: Response): Promise<void> {
        const resultService = await this.authUserService.getActivvvityGroup();
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return;
        }

        res.status(resultService.code).json(
            resultService.group
        );
    }

    async getTimeFromGroupBack(req: Request, res: Response): Promise<void> {
        const id = req.params.id;
        console.log(id);
        const resultlService = await this.authUserService.getTimeFromGroupService(String(id));
        if (resultlService.code !== 200) {
            res.status(resultlService.code).send(
                resultlService.error
            )
            return;
        }

        res.status(resultlService.code).json(
            resultlService.group
        )
    }

    // POST METHODES ----------------------

    async postUpdateUser(req: Request, res: Response): Promise<void> {
        const { email, password, oldPassword } = req.body;

        const resultService = await this.authUserService.UpdateUserService(oldPassword, password, email);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            );
            return
        }
        res.status(resultService.code).send(
            resultService.message
        );
    }

    async postCreateGroupTime(req: Request, res: Response): Promise<void> {
        const { nameGroup } = req.body;

        const resultService = await this.authUserService.createNewGroupTime(nameGroup);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return
        }
        res.status(resultService.code).send(
            resultService.message
        );
    }

    async postCreateTime(req: Request, res: Response): Promise<void> {
        const { idGroup, time } = req.body;

        const resultService = await this.authUserService.createNewTime(idGroup, time);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return
        }
        res.status(resultService.code).send(
            resultService.message
        )
    }

    async postUpdatGroupTimeeActivity(req: Request, res: Response): Promise<void> {
        const { id, activity } = req.body;

        const resultService = await this.authUserService.activityGroupTime(id, activity);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return
        }

        res.status(resultService.code).send(
            resultService.message
        );
    }

    // DELET METHODES ----------------------

    /**
     * Vai deletar o grupo e todos os horários pertencentes a ele.
     */
    async deletGroup(req: Request, res: Response): Promise<void> {
        const { id } = req.body;

        const resultService = await this.authUserService.deletGroup(id);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return
        }

        res.status(resultService.code).send(
            resultService.message
        );
    }

    async deletTime(req: Request, res: Response) {
        const { id } = req.body;

        const resultService = await this.authUserService.deletTime(id);
        if (resultService.code !== 200) {
            res.status(resultService.code).send(
                resultService.error
            )
            return
        }

        res.status(resultService.code).send(
            resultService.message
        );
    }
}
