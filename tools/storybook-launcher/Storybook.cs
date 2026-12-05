// Storybook.exe — запуск Storybook двойным кликом (Windows). Лежит в корне репозитория.
// Пересборка (компилятор есть в любой Windows 10/11), из корня репозитория в PowerShell:
//   & C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /codepage:65001 /target:winexe /r:System.Windows.Forms.dll /out:Storybook.exe tools\storybook-launcher\Storybook.cs
//
// Важно: Storybook запускается через node напрямую, а не через «npm run storybook».
// npm отдаёт команду «storybook dev …» в cmd, а cmd сначала ищет программу в текущей папке
// без учёта регистра — и находит этот же Storybook.exe. Он запускал сам себя по кругу.
using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

[assembly: System.Reflection.AssemblyTitle("Sloyka Storybook")]

static class Program
{
    const string Url = "http://localhost:6006";
    // Проверяем по IPv4: Storybook слушает 127.0.0.1, а «localhost» в .NET может уйти на ::1 и не ответить.
    const string CheckUrl = "http://127.0.0.1:6006";
    const string StorybookCli = @"node_modules\storybook\dist\bin\dispatcher.js";

    [STAThread]
    static void Main()
    {
        // Второй экземпляр (двойной клик дважды) ничего не запускает.
        bool first;
        using (var mutex = new Mutex(true, @"Local\SloykaStorybookLauncher", out first))
        {
            if (!first) return;
            Run();
        }
    }

    static void Run()
    {
        // Уже запущен — просто открываем браузер.
        if (IsUp()) { Open(); return; }

        string dir = AppDomain.CurrentDomain.BaseDirectory;
        if (!File.Exists(Path.Combine(dir, "package.json")))
        {
            Error("Не нашёл папку sloyka-ui. Положи Storybook.exe в корень репозитория.");
            return;
        }

        // Окно консоли со Storybook: закроешь его — Storybook остановится.
        string cmdArgs = "/k title Sloyka Storybook - закрой окно, чтобы остановить";
        if (!File.Exists(Path.Combine(dir, StorybookCli)))
            cmdArgs += " && npm install";
        cmdArgs += " && node \"" + StorybookCli + "\" dev -p 6006 --no-open";

        Process.Start(new ProcessStartInfo("cmd.exe", cmdArgs)
        {
            WorkingDirectory = dir,
            UseShellExecute = true
        });

        // Ждём сервер до 5 минут (первый запуск с npm install бывает долгим).
        for (int i = 0; i < 300; i++)
        {
            Thread.Sleep(1000);
            if (IsUp()) { Open(); return; }
        }
        MessageBox.Show("Storybook не поднялся за 5 минут. Посмотри ошибку в окне консоли.",
            "Storybook", MessageBoxButtons.OK, MessageBoxIcon.Warning);
    }

    static bool IsUp()
    {
        try
        {
            var req = (HttpWebRequest)WebRequest.Create(CheckUrl);
            req.Timeout = 800;
            using (var resp = (HttpWebResponse)req.GetResponse()) return true;
        }
        catch (WebException e) { return e.Response != null; }
        catch { return false; }
    }

    static void Open()
    {
        Process.Start(new ProcessStartInfo(Url) { UseShellExecute = true });
    }

    static void Error(string text)
    {
        MessageBox.Show(text, "Storybook", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }
}
