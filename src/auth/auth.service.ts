import { Injectable, NotFoundException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { UserService } from 'src/user/user.service'
import { AuthDto } from './dto/auth.dto'
import { verify } from 'argon2'
import { Response } from 'express'


@Injectable()
export class AuthService {
    REFRESH_TOKEN_NAME = 'refreshToken'
    EXPIRE_DAY_REFRESH_TOKEN = 1

    constructor(
        private jwtService: JwtService,
        private userService: UserService
    ) { }

    async login(dto: AuthDto) {

        const { password, ...user } = await this.validateUser(dto)
        const tokens = this.issueToken(user.id)

        return {
            ...tokens,
            user
        }
    }

    async register(dto: AuthDto) {

        const oldUser = await this.userService.getByEmail(dto.email)
        if (oldUser) {
            throw new NotFoundException('User with this email already exists')
        }

        const { password, ...user } = await this.userService.create(dto)
        const tokens = this.issueToken(user.id)

        return {
            ...tokens,
            user
        }
    }

    async getNewTokens(refreshToken: string) {
        const result = await this.jwtService.verifyAsync(refreshToken)

        if (!result) {
            throw new NotFoundException('Invalid refresh token')
        }

        const found = await this.userService.getById(result.id)
        if (!found) {
            throw new NotFoundException('User not found')
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...user } = found
        
        if (!user) {
            throw new NotFoundException('User not found')
        }

        const tokens = this.issueToken(user.id)


        return {
            user,
            ...tokens
        }
    }

    private issueToken(userId: string) {
        const data = { id: userId }
        const accessToken = this.jwtService.sign(data, {
            expiresIn: '1h'
        })

        const refreshToken = this.jwtService.sign(data, {
            expiresIn: '7d'
        })

        return {
            accessToken,
            refreshToken
        }
    }

    private async validateUser(dto: AuthDto) {
        const user = await this.userService.getByEmail(dto.email)

        if (!user) { throw new NotFoundException('Invalid user or password') }

        const isValid = await verify(user.password, dto.password)

        if (!isValid) {
            throw new NotFoundException('Invalid user or password')
        }

        return user
    }

    addRefreshTokenToResponse(res: Response, refreshToken: string) {
        const expiresIn = new Date()
        expiresIn.setDate(expiresIn.getDate() + this.EXPIRE_DAY_REFRESH_TOKEN)

        res.cookie(this.REFRESH_TOKEN_NAME, refreshToken, {
            httpOnly: true,
            domain: 'localhost',
            expires: expiresIn,
            secure: true,
            //lax for production
            sameSite: 'none'
        })
    }

    removeRefreshTokenFromResponse(res: Response) {
        res.cookie(this.REFRESH_TOKEN_NAME, '', {
            httpOnly: true,
            domain: 'localhost',
            expires: new Date(0),
            secure: true,
            //lax for production
            sameSite: 'none'
        })
    }


}
