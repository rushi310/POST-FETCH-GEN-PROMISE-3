const postForm = document.getElementById("postForm");
const userIdControl = document.getElementById("userId");
const spinner = document.getElementById("spinner");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const postContainer = document.getElementById("postContainer");
const bodyControl = document.getElementById("body");
const titleControl = document.getElementById("title");

const BASE_URL = "https://jsonplaceholder.typicode.com";
const POST_URL = `${BASE_URL}/posts`;

function snackbar(title, icon) {
    Swal.fire({ title, icon, timer: 3000 });
}

async function apiRequest(url, method = "GET", body = null) {
    const options = { method };

    if (body) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    const res = await fetch(url, options);

    if (!res.ok) {
        throw new Error(`Request failed: ${res.status} ${res.statusText}`);
    }

    return method === "DELETE" ? null : res.json();
}

function createSingleBlogCard(blog) {
    return `
        <div class="col-md-4 mb-4" id="${blog.id}">
            <div class="card h-100">
                <div class="card-header">
                <h3>${blog.title}</h3>
                </div>
                <div class="card-body">
                    <p>${blog.body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary"> Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>
    `;
}

function createPostCard(arr) {
    let result = "";
    const limited = arr.slice(0, 10);
    for (let i = limited.length - 1; i >= 0; i--) {
        result += createSingleBlogCard(limited[i]);
    }
    postContainer.innerHTML = result;
}

async function fetchPosts() {
    spinner.classList.remove("d-none");
    try {
        const response = await apiRequest(POST_URL, "GET");
        createPostCard(response);
    } catch (error) {
        console.log(error);
        snackbar("Error fetching blogs", "error");
    } finally {
        spinner.classList.add("d-none");
    }
}

async function onPostSubmit(event) {
    event.preventDefault();
    const postObj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
    };
    spinner.classList.remove("d-none");
    try {
        const newBlog = await apiRequest(POST_URL, "POST", postObj);
        postContainer.insertAdjacentHTML(
            "afterbegin",
            createSingleBlogCard(newBlog),
        );
        postForm.reset();
        snackbar("Blog created successfully", "success");
    } catch (error) {
        console.log(error);
        snackbar("Error creating blog", "error");
    } finally {
        spinner.classList.add("d-none");
    }
}

async function onEdit(element) {
    const blogId = element.closest(".col-md-4").id;
    spinner.classList.remove("d-none");
    try {
        const blog = await apiRequest(`${POST_URL}/${blogId}`, "GET");
        titleControl.value = blog.title;
        bodyControl.value = blog.body;
        updateBtn.dataset.id = blog.id;
        addBtn.classList.add("d-none");
        updateBtn.classList.remove("d-none");
        postForm.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.log(error);
        snackbar("Error fetching blog", "error");
    } finally {
        spinner.classList.add("d-none");
    }
}

function resetFormToAddMode() {
    postForm.reset();
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    delete updateBtn.dataset.id;
}

async function onPostUpdate(event) {
    if (event) event.preventDefault();
    const blogId = updateBtn.dataset.id;
    if (!blogId) {
        snackbar("No blog selected to update", "warning");
        return;
    }
    const updatedObj = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
    };
    spinner.classList.remove("d-none");
    try {
        const updatedBlog = await apiRequest(`${POST_URL}/${blogId}`, "PATCH", updatedObj);
        const blogCard = document.getElementById(blogId);
        if (blogCard) {
            blogCard.querySelector(".card-header h3").textContent = updatedBlog.title;
            blogCard.querySelector(".card-body p").textContent = updatedBlog.body;
            postContainer.prepend(blogCard);
        }
        snackbar("Blog updated successfully", "success");
        resetFormToAddMode();
    } catch (error) {
        console.log(error);
        snackbar("Error updating blog", "error");
    } finally {
        spinner.classList.add("d-none");
    }
}

async function onRemove(element) {
    const blogCard = element.closest(".col-md-4");
    const blogId = blogCard.id;
    spinner.classList.remove("d-none");
    try {
        await apiRequest(`${POST_URL}/${blogId}`, "DELETE");
        blogCard.remove();
        snackbar("Blog deleted successfully", "success");
    } catch (error) {
        console.log(error);
        snackbar("Error deleting blog", "error");
    } finally {
        spinner.classList.add("d-none");
    }
}

fetchPosts();
postForm.addEventListener("submit", onPostSubmit);
updateBtn.addEventListener("click", onPostUpdate);