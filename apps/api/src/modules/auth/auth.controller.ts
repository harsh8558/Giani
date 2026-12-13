import {
  Controller,
  Body,
  Get,
  Post,
  Req,
  Res,
  Param,
  ParseUUIDPipe,
  BadRequestException,
  NotFoundException,
  HttpCode,
  Header,
} from '@nestjs/common';
import { loginSchema } from '@gianis/validators/auth';
import { Requires, RequestContext, cookie } from '../../common/access.guard';
import { AuthService, accessSeconds, refreshSeconds } from './auth.service';

type Response = { setHeader(name: string, value: string[]): void };
function setSession(
  res: Response,
  tokens?: { access: string; refresh: string },
) {
  const flags =
    '; HttpOnly; SameSite=Strict' +
    (process.env.NODE_ENV === 'production' ? '; Secure' : '');
  res.setHeader('Set-Cookie', [
    'gianis_access=' +
      (tokens?.access ?? '') +
      '; Path=/api; Max-Age=' +
      (tokens ? accessSeconds : 0) +
      flags,
    'gianis_refresh=' +
      (tokens?.refresh ?? '') +
      '; Path=/api/auth; Max-Age=' +
      (tokens ? refreshSeconds : 0) +
      flags,
  ]);
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('login')
  @HttpCode(204)
  @Requires('session.login')
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success)
      throw new BadRequestException({ code: 'INVALID_LOGIN_INPUT' });
    setSession(res, await this.auth.login(parsed.data));
  }

  @Post('refresh')
  @HttpCode(204)
  @Requires('session.refresh')
  async refresh(
    @Req() req: RequestContext,
    @Res({ passthrough: true }) res: Response,
  ) {
    setSession(
      res,
      await this.auth.consume(cookie(req, 'gianis_refresh'), 'refresh'),
    );
  }

  @Post('logout')
  @HttpCode(204)
  @Requires('session.logout')
  async logout(
    @Req() req: RequestContext,
    @Res({ passthrough: true }) res: Response,
  ) {
    setSession(res);
    await this.auth.consume(cookie(req, 'gianis_refresh'), 'logout');
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @Requires('session.self')
  me(@Req() req: RequestContext) {
    return req.principal;
  }

  @Get('outlets/:outletId')
  @Header('Cache-Control', 'no-store')
  @Requires('outlet.view')
  async outlet(@Param('outletId', ParseUUIDPipe) id: string) {
    const outlet = await this.auth.outlet(id);
    if (!outlet) throw new NotFoundException({ code: 'OUTLET_NOT_FOUND' });
    return outlet;
  }
}
