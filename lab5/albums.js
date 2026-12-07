const albumsStatus = document.querySelector("#albums-status");
const albumsBody = document.querySelector("#server-albums-body");

async function loadAlbums() {
    try {
        const response = await fetch("http://localhost:8000/albums");
        if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);

        const result = await response.json();
        albumsBody.replaceChildren();

        result.data.forEach((album) => {
            const row = document.createElement("tr");
            [album.title, album.year, album.tracks].forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.append(cell);
            });
            albumsBody.append(row);
        });

        albumsStatus.textContent = `Данные обновлены: ${new Date().toLocaleTimeString()}`;
    } catch (error) {
        console.error("Не удалось загрузить альбомы:", error);
        albumsStatus.textContent = "Не удалось загрузить данные. Проверьте, запущен ли сервер.";
    }
}

loadAlbums();
// Повторная загрузка каждые 5 минут.
setInterval(loadAlbums, 5 * 60 * 1000);
