import { Controller, Get, Req, Res, UseGuards } from "@nestjs/common";
import { Response } from "express";
import { AuthGuard } from "@/auth/auth.guard";
import { TransactionsService } from "./transactions.service";

@Controller("transactions")
@UseGuards(AuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get("/")
  async getAllTransactions(@Req() req: any) {
    return await this.transactionsService.getAllTransactions(req.query);
  }

  @Get("/user/:wallet")
  async getUserTransactions(@Req() req: any) {
    return await this.transactionsService.getUserTransactions(
      req.query,
      req.user,
      req.params.wallet,
    );
  }

  @Get("/export-to-csv")
  async exportToCsv(@Req() req: any, @Res() res: Response) {
    const { filename, content } = await this.transactionsService.exportToCSV(
      req.query,
    );
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(content);
  }

  @Get("/:id")
  async getTransaction(@Req() req: any) {
    return await this.transactionsService.getTransactionById(req.params.id);
  }
}
