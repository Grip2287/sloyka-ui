// Storybook.exe — запуск Storybook двойным кликом (Windows). Лежит в корне репозитория.
// Пересборка (компилятор есть в любой Windows 10/11), из корня репозитория в PowerShell:
//   & C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /codepage:65001 /target:winexe /r:System.Windows.Forms.dll /out:Storybook.exe tools\storybook-launcher\Storybook.cs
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

    [STAThread]
    static void Main()
    {
        // Уже запущен — просто открываем браузер.
        if (IsUp()) { Open(); return; }

        string dir = AppDomain.CurrentDomain.BaseDirectory;
        if (!File.Exists(Path.Combine(dir, "package.json")))
        {
            MessageBox.Show("Не нашёл папку sloyka-ui. Положи Storybook.exe в корень репозитория.",
                "Storybook", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }

        // Окно консоли со Storybook: закроешь его — Storybook остановится.
        string cmdArgs = "/k title Sloyka Storybook (закрой окно, чтобы остановить)";
        if (!Directory.Exists(Path.Combine(dir, "node_modules")))
            cmdArgs += " && npm install";
        cmdArgs += " && npm run storybook";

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
            var req = (HttpWebRequest)WebRequest.Create(Url);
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
}
